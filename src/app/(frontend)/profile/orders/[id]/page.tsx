import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import { getPayloadClient } from '@/lib/payload'
import Link from 'next/link'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'Деталі замовлення',
  description: 'Деталі вашого замовлення в АГРОТЕХСЕЙЛ ПЛЮС.',
  robots: {
    index: false,
    follow: false,
  },
}

export const dynamic = 'force-dynamic'

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayloadClient()
  const headersList = await headers()

  const { user } = await payload.auth({ headers: headersList })

  if (!user) {
    redirect('/login')
  }

  // Отримуємо замовлення за ID
  let order
  try {
    order = await payload.findByID({
      collection: 'orders',
      id,
    })
  } catch (error) {
    notFound()
  }

  // Перевіряємо, чи належить замовлення цьому користувачу
  const customerId = typeof order.customer === 'object' ? order.customer?.id : order.customer
  if (customerId !== user.id) {
    notFound()
  }

  return (
    <div className={`container ${styles.orderPage}`}>
      <Link href="/profile" className={styles.backLink}>
        &larr; Назад до кабінету
      </Link>

      <div className={styles.header}>
        <h1>Замовлення №{order.orderNumber}</h1>
        <span className={styles.status}>{getStatusLabel(order.status)}</span>
      </div>

      <div className={styles.meta}>
        <p>
          <strong>Дата створення:</strong> {new Date(order.createdAt).toLocaleString('uk-UA')}
        </p>
        <p>
          <strong>Спосіб оплати:</strong> {order.paymentMethod || 'Не вказано'}
        </p>
        <p>
          <strong>Статус:</strong> {getStatusLabel(order.status)}
        </p>
      </div>

      <div className={styles.itemsSection}>
        <h2>Товари</h2>
        <div className={styles.itemsList}>
          {order.items.map((item: any) => (
            <div key={item.id} className={styles.item}>
              <div className={styles.itemInfo}>
                <span className={styles.itemName}>{item.productName}</span>
                <span className={styles.itemSku}>Артикул: {item.sku}</span>
              </div>
              <div className={styles.itemPrice}>
                <span>{item.price} ₴</span>
                <span>x {item.quantity}</span>
                <span className={styles.itemTotal}>{item.price * item.quantity} ₴</span>
              </div>
            </div>
          ))}
        </div>
        <div className={styles.totalRow}>
          <span>Разом:</span>
          <span>{order.total} ₴</span>
        </div>
      </div>

      <div className={styles.deliverySection}>
        <h2>Доставка</h2>
        <p>
          <strong>Адреса:</strong> {order.shippingAddress || 'Не вказано'}
        </p>
        {order.comment && (
          <p>
            <strong>Коментар:</strong> {order.comment}
          </p>
        )}
      </div>
    </div>
  )
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    new: 'Нове',
    pending_payment: 'Очікує оплати',
    paid: 'Оплачено',
    processing: 'В обробці',
    shipped: 'Відправлено',
    completed: 'Виконано',
    cancelled: 'Скасовано',
    returned: 'Повернення',
  }
  return labels[status] || status
}
