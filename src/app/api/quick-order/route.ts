import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { sendTelegramMessage } from '@/lib/telegram'

// Функція для екранування HTML-символів (для Telegram parse_mode: 'HTML')
const escapeHtml = (text: string): string => {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { phone, productId, quantity } = body

    // Перевірка обов'язкових полів
    if (!phone || !productId || !quantity) {
      return NextResponse.json({ error: "Не всі обов'язкові поля заповнені" }, { status: 400 })
    }

    // Перевірка кількості (ціле число, >= 1)
    if (!Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json({ error: 'Некоректна кількість товару' }, { status: 400 })
    }

    const payload = await getPayloadClient()

    // Отримуємо товар з бази (назва береться з бази, а не з клієнта)
    const product = await payload.findByID({
      collection: 'products',
      id: productId,
    })

    if (!product || !product.isPublished) {
      return NextResponse.json({ error: 'Товар недоступний' }, { status: 400 })
    }

    // Перевірка залишку
    if (product.stockQuantity < quantity) {
      return NextResponse.json(
        { error: `Недостатньо товару на складі. Доступно: ${product.stockQuantity}` },
        { status: 400 },
      )
    }

    // Екрануємо телефон для безпечної вставки в HTML
    const safePhone = escapeHtml(String(phone))

    // Відправляємо повідомлення в Telegram
    const message = `
⚡ <b>Замовлення в 1 клік</b>

📞 <b>Телефон:</b> ${safePhone}
📦 <b>Товар:</b> ${product.name}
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
