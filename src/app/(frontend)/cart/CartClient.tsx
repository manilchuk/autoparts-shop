'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import styles from './page.module.css'

export function CartClient() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart, syncCart, isInitialized } =
    useCart()
  const [isSyncing, setIsSyncing] = useState(true)

  useEffect(() => {
    if (!isInitialized) return

    const doSync = async () => {
      await syncCart()
      setIsSyncing(false)
    }
    doSync()
  }, [isInitialized])

  if (isSyncing) {
    return (
      <div className={`container ${styles.empty}`}>
        <div className={styles.spinner}></div>
        <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Оновлення кошика...</p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className={`container ${styles.empty}`}>
        <h1>Кошик порожній</h1>
        <p>Ви ще не додали жодного товару.</p>
        <Link href="/catalog" className={styles.continueBtn}>
          Перейти до каталогу
        </Link>
      </div>
    )
  }

  return (
    <div className={`container ${styles.cartPage}`}>
      <h1 className={styles.title}>Кошик</h1>

      <div className={styles.grid}>
        <div className={styles.items}>
          {items.map((item) => (
            <div key={item.product.id} className={styles.item}>
              <div className={styles.imageWrapper}>
                {item.product.images?.[0]?.image ? (
                  <img
                    src={
                      typeof item.product.images[0].image === 'object'
                        ? item.product.images[0].image.url!
                        : ''
                    }
                    alt={item.product.name}
                    className={styles.image}
                  />
                ) : item.product.imageUrl ? (
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className={styles.image}
                  />
                ) : (
                  <div className={styles.placeholder}></div>
                )}
              </div>

              <div className={styles.info}>
                <h3>{item.product.name}</h3>
                <p className={styles.price}>{item.product.price} ₴</p>
              </div>

              <div className={styles.controls}>
                <div className={styles.quantity}>
                  <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                    +
                  </button>
                </div>

                <button className={styles.remove} onClick={() => removeItem(item.product.id)}>
                  Видалити
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.summary}>
          <h2>Разом</h2>
          <div className={styles.totalRow}>
            <span>Сума:</span>
            <span>{totalPrice} ₴</span>
          </div>
          <Link
            href="/checkout"
            className={styles.checkoutBtn}
            style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}
          >
            Оформити замовлення
          </Link>
          <button className={styles.clearBtn} onClick={clearCart}>
            Очистити кошик
          </button>
        </div>
      </div>
    </div>
  )
}
