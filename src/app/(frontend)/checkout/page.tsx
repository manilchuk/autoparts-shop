'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import styles from './page.module.css'

const DELIVERY_METHODS = [
  { value: 'nova_poshta', label: 'Нова Пошта', freeFrom: 100000 },
  { value: 'sat', label: 'SAT', freeFrom: 50000 },
  { value: 'courier', label: "Доставка кур'єром", freeFrom: 100000 },
  { value: 'pickup', label: 'Самовивіз (м. Вишневе)', freeFrom: 0 },
]

const PAYMENT_METHODS = [
  { value: 'cod', label: 'Післяплата "Нова Пошта" (передоплата на суму доставки)' },
  { value: 'invoice', label: 'Оплата на рахунок (безготівкова)' },
  { value: 'card', label: 'Оплата картою' },
]

interface Settlement {
  Present: string
  Ref: string
  DeliveryCity: string
  Warehouses: number
}

interface Warehouse {
  Ref: string
  Description: string
  Number: string
}

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const router = useRouter()

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    deliveryMethod: 'nova_poshta',
    settlement: '',
    department: '',
    paymentMethod: 'cod',
    comment: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Стан для автокомпліту населених пунктів
  const [settlementQuery, setSettlementQuery] = useState('')
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [showSettlements, setShowSettlements] = useState(false)
  const [selectedSettlement, setSelectedSettlement] = useState<Settlement | null>(null)

  // Стан для відділень
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [warehouseQuery, setWarehouseQuery] = useState('')
  const [showWarehouses, setShowWarehouses] = useState(false)
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null)

  const settlementRef = useRef<HTMLDivElement>(null)
  const warehouseRef = useRef<HTMLDivElement>(null)

  // Закриття випадаючих списків при кліку поза ними
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (settlementRef.current && !settlementRef.current.contains(e.target as Node)) {
        setShowSettlements(false)
      }
      if (warehouseRef.current && !warehouseRef.current.contains(e.target as Node)) {
        setShowWarehouses(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Пошук населених пунктів
  useEffect(() => {
    if (settlementQuery.length < 2) {
      setSettlements([])
      return
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/novaposhta/settlements?query=${encodeURIComponent(settlementQuery)}`,
        )
        const data = await res.json()
        setSettlements(data.settlements || [])
        setShowSettlements(true)
      } catch (err) {
        console.error('Settlement search error:', err)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [settlementQuery])

  // Завантаження відділень при виборі населеного пункту
  useEffect(() => {
    if (!selectedSettlement) {
      setWarehouses([])
      return
    }

    const fetchWarehouses = async () => {
      try {
        const res = await fetch(
          `/api/novaposhta/warehouses?cityRef=${selectedSettlement.DeliveryCity}`,
        )
        const data = await res.json()
        setWarehouses(data.warehouses || [])
      } catch (err) {
        console.error('Warehouses fetch error:', err)
      }
    }

    fetchWarehouses()
  }, [selectedSettlement])

  // Фільтрація відділень за пошуком
  const filteredWarehouses = warehouses.filter(
    (w) =>
      w.Description.toLowerCase().includes(warehouseQuery.toLowerCase()) ||
      w.Number.includes(warehouseQuery),
  )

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

  const handleSettlementSelect = (settlement: Settlement) => {
    setSelectedSettlement(settlement)
    setSettlementQuery(settlement.Present)
    setShowSettlements(false)
    setFormData({ ...formData, settlement: settlement.Present, department: '' })
    setSelectedWarehouse(null)
    setWarehouseQuery('')
  }

  const handleWarehouseSelect = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse)
    setWarehouseQuery(warehouse.Description)
    setShowWarehouses(false)
    setFormData({ ...formData, department: warehouse.Description })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    try {
      const deliveryLabel =
        DELIVERY_METHODS.find((m) => m.value === formData.deliveryMethod)?.label || ''

      const paymentLabel =
        PAYMENT_METHODS.find((m) => m.value === formData.paymentMethod)?.label || ''

      const shippingAddress =
        formData.deliveryMethod === 'pickup'
          ? 'Самовивіз (м. Вишневе)'
          : formData.deliveryMethod === 'nova_poshta'
            ? `${formData.settlement}, ${formData.department}`
            : `${formData.settlement}, ${formData.department}`

      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          customerPhone: formData.customerPhone,
          shippingAddress: `${deliveryLabel}: ${shippingAddress}`,
          items,
          total: totalPrice,
          paymentMethod: paymentLabel,
          comment: formData.comment,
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

  const selectedDelivery = DELIVERY_METHODS.find((m) => m.value === formData.deliveryMethod)
  const isFreeDelivery =
    selectedDelivery && selectedDelivery.freeFrom > 0 && totalPrice >= selectedDelivery.freeFrom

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

          <h2 style={{ marginTop: '24px' }}>Спосіб доставки</h2>

          <div className={styles.deliveryOptions}>
            {DELIVERY_METHODS.map((m) => (
              <label
                key={m.value}
                className={`${styles.paymentOption} ${formData.deliveryMethod === m.value ? styles.active : ''}`}
              >
                <input
                  type="radio"
                  name="deliveryMethod"
                  value={m.value}
                  checked={formData.deliveryMethod === m.value}
                  onChange={handleChange}
                />
                <span>{m.label}</span>
              </label>
            ))}
          </div>

          {selectedDelivery && selectedDelivery.freeFrom > 0 && (
            <p className={isFreeDelivery ? styles.freeDelivery : styles.warning}>
              {isFreeDelivery
                ? `✓ Безкоштовна доставка (замовлення від ${selectedDelivery.freeFrom.toLocaleString('uk-UA')} ₴)`
                : `Доставка платна. Безкоштовно при замовленні від ${selectedDelivery.freeFrom.toLocaleString('uk-UA')} ₴.`}
            </p>
          )}

          {formData.deliveryMethod === 'nova_poshta' && (
            <>
              <div className={styles.field} style={{ position: 'relative' }} ref={settlementRef}>
                <label>Населений пункт *</label>
                <input
                  type="text"
                  value={settlementQuery}
                  onChange={(e) => setSettlementQuery(e.target.value)}
                  placeholder="Почніть вводити назву..."
                  required
                />
                {showSettlements && settlements.length > 0 && (
                  <div className={styles.dropdown}>
                    {settlements.map((s) => (
                      <div
                        key={s.Ref}
                        className={styles.dropdownItem}
                        onClick={() => handleSettlementSelect(s)}
                      >
                        {s.Present} ({s.Warehouses} відділень)
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedSettlement && (
                <div className={styles.field} style={{ position: 'relative' }} ref={warehouseRef}>
                  <label>Відділення *</label>
                  <input
                    type="text"
                    value={warehouseQuery}
                    onChange={(e) => {
                      setWarehouseQuery(e.target.value)
                      setShowWarehouses(true)
                    }}
                    onFocus={() => setShowWarehouses(true)}
                    placeholder="Пошук відділення..."
                    required
                  />
                  {showWarehouses && filteredWarehouses.length > 0 && (
                    <div className={styles.dropdown}>
                      {filteredWarehouses.map((w) => (
                        <div
                          key={w.Ref}
                          className={styles.dropdownItem}
                          onClick={() => handleWarehouseSelect(w)}
                        >
                          {w.Description}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {formData.deliveryMethod !== 'nova_poshta' && formData.deliveryMethod !== 'pickup' && (
            <>
              <div className={styles.field} style={{ marginTop: '16px' }}>
                <label>Населений пункт *</label>
                <input
                  type="text"
                  name="settlement"
                  required
                  value={formData.settlement}
                  onChange={handleChange}
                  placeholder="Наприклад: Київ"
                />
              </div>

              <div className={styles.field}>
                <label>Відділення / адреса *</label>
                <input
                  type="text"
                  name="department"
                  required
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Вулиця, будинок"
                />
              </div>
            </>
          )}

          <h2 style={{ marginTop: '24px' }}>Спосіб оплати</h2>

          <div className={styles.paymentOptions}>
            {PAYMENT_METHODS.map((m) => (
              <label
                key={m.value}
                className={`${styles.paymentOption} ${formData.paymentMethod === m.value ? styles.active : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={m.value}
                  checked={formData.paymentMethod === m.value}
                  onChange={handleChange}
                />
                <span>{m.label}</span>
              </label>
            ))}
          </div>

          {formData.paymentMethod === 'cod' && (
            <p className={styles.warning}>
              ⚠️ Післяплата "Нова Пошта" здійснюється за умови мінімальної передоплати на суму
              доставки.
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
            {isSubmitting ? 'Обробка...' : `Підтвердити замовлення на ${totalPrice.toFixed(2)} ₴`}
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

          <div className={styles.total}>
            <span>Разом:</span>
            <span>{totalPrice.toFixed(2)} ₴</span>
          </div>
        </div>
      </div>
    </div>
  )
}
