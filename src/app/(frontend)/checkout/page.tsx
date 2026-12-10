'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import styles from './page.module.css'

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const router = useRouter()

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    paymentMethod: 'online', // 'online' або 'cod'
    comment: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (items.length === 0) {
    return (
      <div className={`container ${styles.empty}`}>
        <h1>Кошик порожній</h1>
        <p>Додайте товари перед оформленням замовлення.</p>
        <button onClick={() => router.push('/catalog')} className={styles.btn}>
          Перейти до каталогу
        </button>
      </div>
    )
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          items,
          total: totalPrice,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Щось пішло не так')
      }

      clearCart()
      router.push(`/checkout/success?orderNumber=${data.orderNumber}`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Розрахунок комісії для післяплати (наприклад, 20 грн + 2%)
  const codCommission = formData.paymentMethod === 'cod' ? 20 + totalPrice * 0.02 : 0
  const finalTotal = totalPrice + codCommission

  return (
    <div className={`container ${styles.checkout}`}>
      <h1 className={styles.title}>Оформлення замовлення</h1>

      <div className={styles.grid}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <h2>Контактні дані</h2>

          <div className={styles.field}>
            <label>Ім'я та прізвище *</label>
            <input
              type="text"
              name="customerName"
              required
              value={formData.customerName}
              onChange={handleChange}
            />
          </div>

          <div className={styles.field}>
            <label>Email *</label>
            <input
              type="email"
              name="customerEmail"
              required
              value={formData.customerEmail}
              onChange={handleChange}
            />
          </div>

          <div className={styles.field}>
            <label>Телефон *</label>
            <input
              type="tel"
              name="customerPhone"
              required
              value={formData.customerPhone}
              onChange={handleChange}
            />
          </div>

          <div className={styles.field}>
            <label>Адреса доставки (або відділення Нової Пошти)</label>
            <textarea
              name="shippingAddress"
              rows={3}
              value={formData.shippingAddress}
              onChange={handleChange}
            />
          </div>

          <h2 style={{ marginTop: '24px' }}>Спосіб оплати</h2>

          <div className={styles.paymentOptions}>
            <label
              className={`${styles.paymentOption} ${formData.paymentMethod === 'online' ? styles.active : ''}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="online"
                checked={formData.paymentMethod === 'online'}
                onChange={handleChange}
              />
              <span>Онлайн-оплата карткою</span>
            </label>

            <label
              className={`${styles.paymentOption} ${formData.paymentMethod === 'cod' ? styles.active : ''}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={formData.paymentMethod === 'cod'}
                onChange={handleChange}
              />
              <span>Післяплата (при отриманні)</span>
            </label>
          </div>

          {formData.paymentMethod === 'cod' && (
            <p className={styles.warning}>
              ⚠️ При післяплаті стягується додаткова комісія: 20 ₴ + 2% від суми замовлення. Комісія
              становитиме: <strong>{codCommission.toFixed(2)} ₴</strong>
            </p>
          )}

          <div className={styles.field} style={{ marginTop: '24px' }}>
            <label>Коментар до замовлення</label>
            <textarea
              name="comment"
              rows={3}
              value={formData.comment}
              onChange={handleChange}
              placeholder="Додаткова інформація..."
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
            {isSubmitting ? 'Обробка...' : `Підтвердити замовлення на ${finalTotal.toFixed(2)} ₴`}
          </button>
        </form>

        <div className={styles.summary}>
          <h2>Ваше замовлення</h2>
          <ul className={styles.itemsList}>
            {items.map((item) => (
              <li key={item.product.id}>
                <span>
                  {item.product.name} x {item.quantity}
                </span>
                <span>{item.product.price * item.quantity} ₴</span>
              </li>
            ))}
          </ul>

          <div className={styles.totalRow}>
            <span>Сума товарів:</span>
            <span>{totalPrice} ₴</span>
          </div>

          {formData.paymentMethod === 'cod' && (
            <div className={styles.totalRow} style={{ color: '#f59e0b' }}>
              <span>Комісія післяплати:</span>
              <span>{codCommission.toFixed(2)} ₴</span>
            </div>
          )}

          <div className={styles.total}>
            <span>Разом до сплати:</span>
            <span>{finalTotal.toFixed(2)} ₴</span>
          </div>
        </div>
      </div>
    </div>
  )
}
