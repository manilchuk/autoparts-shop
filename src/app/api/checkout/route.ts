import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    // Додаємо paymentMethod та comment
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
    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    const formattedItems = items.map((item: any) => ({
      product: item.product.id,
      productName: item.product.name,
      sku: item.product.sku,
      price: item.product.price,
      quantity: item.quantity,
    }))

    // Визначаємо статус залежно від способу оплати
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
        paymentMethod: paymentMethod === 'cod' ? 'Післяплата' : 'Онлайн-оплата',
        comment,
        status: status,
      },
    })

    return NextResponse.json({ success: true, orderId: order.id, orderNumber: order.orderNumber })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json({ error: 'Помилка при створенні замовлення' }, { status: 500 })
  }
}
