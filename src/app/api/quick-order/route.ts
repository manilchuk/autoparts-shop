import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { sendTelegramMessage } from '@/lib/telegram'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { phone, productId, productName, quantity } = body

    if (!phone || !productId || !productName || !quantity) {
      return NextResponse.json({ error: "Не всі обов'язкові поля заповнені" }, { status: 400 })
    }

    const payload = await getPayloadClient()

    // Перевіряємо, чи товар існує і опублікований
    const product = await payload.findByID({
      collection: 'products',
      id: productId,
    })

    if (!product || !product.isPublished) {
      return NextResponse.json({ error: 'Товар недоступний' }, { status: 400 })
    }

    // Відправляємо повідомлення в Telegram
    const message = `
⚡ <b>Замовлення в 1 клік</b>

📞 <b>Телефон:</b> ${phone}
📦 <b>Товар:</b> ${productName}
🔢 <b>Кількість:</b> ${quantity}
💰 <b>Ціна:</b> ${product.price} ₴
💵 <b>Сума:</b> ${product.price * quantity} ₴

🕒 ${new Date().toLocaleString('uk-UA')}
    `.trim()

    const sent = await sendTelegramMessage(message)

    if (!sent) {
      return NextResponse.json({ error: 'Помилка відправки в Telegram' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Quick order error:', error)
    return NextResponse.json({ error: 'Помилка обробки заявки' }, { status: 500 })
  }
}
