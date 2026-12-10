import Link from 'next/link'
import styles from './page.module.css'

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string }>
}) {
  const { orderNumber } = await searchParams

  return (
    <div className={`container ${styles.success}`}>
      <div className={styles.icon}>✓</div>
      <h1>Дякуємо за замовлення!</h1>
      <p>Ваше замовлення успішно прийнято.</p>
      {orderNumber && (
        <p className={styles.orderNumber}>
          Номер вашого замовлення: <strong>{orderNumber}</strong>
        </p>
      )}
      <p className={styles.note}>
        Наш менеджер зв'яжеться з вами найближчим часом для підтвердження.
      </p>

      <Link href="/catalog" className={styles.btn}>
        Повернутися до каталогу
      </Link>
    </div>
  )
}
