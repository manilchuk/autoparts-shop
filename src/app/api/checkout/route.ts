import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import { sendTelegramMessage } from '@/lib/telegram'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      paymentMethod,
      comment,
    } = body

    if (!customerName || !customerEmail || !customerPhone || !items || items.length === 0) {
      return NextResponse.json({ error: "Не всі обов'язкові поля заповнені" }, { status: 400 })
    }

    const payload = await getPayloadClient()
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    // Перевіряємо, що кількість — ціле число
    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        return NextResponse.json(
          {
            error: `Некоректна кількість товару "${item.product?.name || '?'}": має бути ціле число більше 0`,
          },
          { status: 400 },
        )
      }
    }

    // Агрегуємо кількість по кожному товару (якщо той самий товар двома рядками)
    const quantityByProduct = new Map<number, number>()
    for (const item of items) {
      const productId = item.product.id
      quantityByProduct.set(productId, (quantityByProduct.get(productId) || 0) + item.quantity)
    }

    // Перевіряємо залишки та публікацію для кожного унікального товару
    let calculatedTotal = 0
    const validatedItems = []

    for (const [productId, totalQuantity] of quantityByProduct.entries()) {
      const product = await payload.findByID({
        collection: 'products',
        id: productId,
      })

      if (!product) {
        return NextResponse.json({ error: `Товар з ID ${productId} не знайдено` }, { status: 400 })
      }

      if (!product.isPublished) {
        return NextResponse.json(
          { error: `Товар "${product.name}" знято з публікації` },
          { status: 400 },
        )
      }

      if (product.stockQuantity < totalQuantity) {
        return NextResponse.json(
          {
            error: `Недостатньо товару "${product.name}" на складі. Доступно: ${product.stockQuantity}, потрібно: ${totalQuantity}`,
          },
          { status: 400 },
        )
      }

      // Перераховуємо суму за актуальною ціною з бази
      calculatedTotal += product.price * totalQuantity

      validatedItems.push({
        product: product.id,
        productName: product.name,
        sku: product.sku,
        price: product.price,
        quantity: totalQuantity,
      })
    }

    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    // Визначаємо статус: якщо післяплата — new, інакше — pending_payment
    const status = paymentMethod?.toLowerCase().includes('післяплата') ? 'new' : 'pending_payment'

    const order = await payload.create({
      collection: 'orders',
      data: {
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        items: validatedItems,
        total: calculatedTotal,
        paymentMethod,
        comment,
        status,
        customer: user ? user.id : undefined,
      },
    })

    // Зменшуємо залишки товарів (за агрегованою кількістю)
    for (const [productId, totalQuantity] of quantityByProduct.entries()) {
      const product = await payload.findByID({
        collection: 'products',
        id: productId,
      })

      const newStock = Math.max(0, product.stockQuantity - totalQuantity)

      await payload.update({
        collection: 'products',
        id: productId,
        data: {
          stockQuantity: newStock,
        },
      })
    }

    // Відправляємо email покупцю
    try {
      const itemsHtml = validatedItems
        .map(
          (item) =>
            `<tr>
              <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.productName}</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${item.price * item.quantity} ₴</td>
            </tr>`,
        )
        .join('')

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #1b1e24; padding: 24px; text-align: center;">
              <h1 style="color: #f58a1f; margin: 0; font-size: 24px;">АГРОТЕХСЕЙЛ ПЛЮС</h1>
            </div>
            <div style="padding: 24px;">
              <h2 style="color: #333; margin-top: 0;">Дякуємо за замовлення!</h2>
              <p style="color: #555;">Вітаємо, ${customerName}!</p>
              <p style="color: #555;">Ваше замовлення <strong>№${orderNumber}</strong> успішно прийнято.</p>

              <h3 style="color: #333; margin-top: 24px;">Деталі замовлення:</h3>
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
                <thead>
                  <tr style="background-color: #f9f9f9;">
                    <th style="padding: 8px; text-align: left; border-bottom: 2px solid #ddd;">Товар</th>
                    <th style="padding: 8px; text-align: center; border-bottom: 2px solid #ddd;">К-сть</th>
                    <th style="padding: 8px; text-align: right; border-bottom: 2px solid #ddd;">Сума</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>

              <p style="color: #333; font-size: 18px; font-weight: bold; text-align: right;">
                Разом: ${calculatedTotal} ₴
              </p>

              <div style="background-color: #f9f9f9; padding: 16px; border-radius: 8px; margin-top: 16px;">
                <p style="color: #555; margin: 4px 0;"><strong>Доставка:</strong> ${shippingAddress}</p>
                <p style="color: #555; margin: 4px 0;"><strong>Оплата:</strong> ${paymentMethod || 'Не вказано'}</p>
                ${comment ? `<p style="color: #555; margin: 4px 0;"><strong>Коментар:</strong> ${comment}</p>` : ''}
              </div>

              <p style="color: #555; margin-top: 24px;">
                Наш менеджер зв'яжеться з вами найближчим часом для підтвердження замовлення.
              </p>

              <p style="color: #888; font-size: 12px; margin-top: 24px;">
                Якщо у вас виникли питання, зв'яжіться з нами за телефоном: +380 (67) 460-09-95
              </p>
            </div>
            <div style="background-color: #1b1e24; padding: 16px; text-align: center;">
              <p style="color: #888; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} АГРОТЕХСЕЙЛ ПЛЮС. Всі права захищені.</p>
            </div>
          </div>
        </body>
        </html>
      `

      await payload.sendEmail({
        to: customerEmail,
        subject: `Замовлення №${orderNumber} прийнято — АГРОТЕХСЕЙЛ ПЛЮС`,
        html: emailHtml,
      })
    } catch (emailError) {
      console.error('Failed to send order confirmation email:', emailError)
    }

    // Відправляємо сповіщення в Telegram
    const itemsList = validatedItems
      .map((item) => `• ${item.productName} x${item.quantity} — ${item.price * item.quantity} ₴`)
      .join('\n')

    const telegramMessage = `
🛒 <b>Нове замовлення №${orderNumber}</b>

👤 <b>Покупець:</b> ${customerName}
📞 <b>Телефон:</b> ${customerPhone}
✉️ <b>Email:</b> ${customerEmail}
🚚 <b>Доставка:</b> ${shippingAddress}
💳 <b>Оплата:</b> ${paymentMethod || 'Не вказано'}

📦 <b>Товари:</b>
${itemsList}

💰 <b>Разом:</b> ${calculatedTotal} ₴
${comment ? `\n💬 <b>Коментар:</b> ${comment}` : ''}

🕒 ${new Date().toLocaleString('uk-UA')}
    `.trim()

    const sent = await sendTelegramMessage(telegramMessage)

    if (!sent) {
      console.error('Failed to send Telegram notification for order:', orderNumber)
    }

    return NextResponse.json({ success: true, orderId: order.id, orderNumber: order.orderNumber })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json({ error: 'Помилка при створенні замовлення' }, { status: 500 })
  }
}
