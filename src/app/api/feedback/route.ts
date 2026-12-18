import { NextResponse } from 'next/server'
import { sendTelegramMessage } from '@/lib/telegram'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { phone, query } = body

    if (!phone || String(phone).trim().length < 5) {
      return NextResponse.json({ error: 'Вкажіть номер телефону' }, { status: 400 })
    }

    const message = `
🔔 <b>Нова заявка на підбір</b>

📞 <b>Телефон:</b> ${phone}
📝 <b>Що потрібно підібрати:</b> ${query || 'Не вказано'}

🕒 ${new Date().toLocaleString('uk-UA')}
    `.trim()

    const sent = await sendTelegramMessage(message)

    if (!sent) {
      return NextResponse.json({ error: 'Помилка відправки в Telegram' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Feedback error:', error)
    return NextResponse.json({ error: 'Помилка обробки заявки' }, { status: 500 })
  }
}
