import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayloadClient } from '@/lib/payload'
import Link from 'next/link'
import styles from './page.module.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Особистий кабінет',
  description: 'Особистий кабінет покупця. Історія замовлень, профіль, адреси.',
  robots: {
    index: false,
    follow: false,
  },
}

export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
  const payload = await getPayloadClient()
  const headersList = await headers()

  const { user } = await payload.auth({ headers: headersList })

  if (!user) {
    redirect('/login')
  }

  const ordersData = await payload.find({
    collection: 'orders',
    where: {
      customer: {
        equals: user.id,
      },
    },
    sort: '-createdAt',
  })

  const orders = ordersData.docs

  return (
    <div className={`container ${styles.profile}`}>
      <div className={styles.header}>
        <h1>Особистий кабінет</h1>
        <div className={styles.userInfo}>
          <p>
            <strong>Email:</strong> {user.email}
          </p>
          {user.firstName && (
            <p>
              <strong>Ім'я:</strong> {user.firstName} {user.lastName}
            </p>
          )}
        </div>
      </div>

      <h2 className={styles.subtitle}>Мої замовлення</h2>

      {orders.length === 0 ? (
        <p className={styles.empty}>У вас ще немає замовлень.</p>
      ) : (
        <div className={styles.orders}>
          {orders.map((order) => (
            <Link href={`/profile/orders/${order.id}`} key={order.id} className={styles.orderCard}>
              <div className={styles.orderHeader}>
                <span className={styles.orderNum}>Замовлення №{order.orderNumber}</span>
                <span className={styles.orderStatus}>{getStatusLabel(order.status)}</span>
              </div>
              <div className={styles.orderDetails}>
                <p>Дата: {new Date(order.createdAt).toLocaleDateString('uk-UA')}</p>
                <p>
                  Сума: <strong>{order.total} ₴</strong>
                </p>
                <p>Спосіб оплати: {order.paymentMethod || 'Не вказано'}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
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
