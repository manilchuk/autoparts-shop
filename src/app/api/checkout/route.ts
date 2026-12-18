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
      total,
      paymentMethod,
      comment,
    } = body

    if (!customerName || !customerEmail || !customerPhone || !items || items.length === 0) {
      return NextResponse.json({ error: "Не всі обов'язкові поля заповнені" }, { status: 400 })
    }

    const payload = await getPayloadClient()
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    // Перевіряємо залишки перед створенням замовлення
    for (const item of items) {
      const product = await payload.findByID({
        collection: 'products',
        id: item.product.id,
      })

      if (!product) {
        return NextResponse.json(
          { error: `Товар "${item.product.name}" не знайдено` },
          { status: 400 },
        )
      }

      if (product.stockQuantity < item.quantity) {
        return NextResponse.json(
          {
            error: `Недостатньо товару "${product.name}" на складі. Доступно: ${product.stockQuantity}`,
          },
          { status: 400 },
        )
      }
    }

    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    const formattedItems = items.map((item: any) => ({
      product: item.product.id,
      productName: item.product.name,
      sku: item.product.sku,
      price: item.product.price,
      quantity: item.quantity,
    }))

    const status = paymentMethod === 'cod' ? 'new' : 'pending_payment'

    const order = await payload.create({
      collection: 'orders',
      data: {
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        items: formattedItems,
        total,
        paymentMethod,
        comment,
        status,
        customer: user ? user.id : undefined,
      },
    })

    // Зменшуємо залишки товарів
    for (const item of items) {
      const product = await payload.findByID({
        collection: 'products',
        id: item.product.id,
      })

      const newStock = Math.max(0, product.stockQuantity - item.quantity)

      await payload.update({
        collection: 'products',
        id: item.product.id,
        data: {
          stockQuantity: newStock,
        },
      })
    }

    // Відправляємо сповіщення в Telegram
    const itemsList = items
      .map(
        (item: any) =>
          `• ${item.product.name} x${item.quantity} — ${item.product.price * item.quantity} ₴`,
      )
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

💰 <b>Разом:</b> ${total} ₴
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
