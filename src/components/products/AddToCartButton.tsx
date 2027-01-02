'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import type { Product } from '@/payload-types'
import { QuickOrderModal } from './QuickOrderModal'
import styles from './AddToCartButton.module.css'

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem, items } = useCart()

  const isLightTireCategory =
    product.category &&
    typeof product.category === 'object' &&
    'slug' in product.category &&
    product.category.slug === 'legkovi-shyny'

  const defaultQuantity = isLightTireCategory ? Math.min(2, product.stockQuantity) : 1
  const [quantity, setQuantity] = useState(defaultQuantity)
  const [isAdded, setIsAdded] = useState(false)
  const [isQuickOrderOpen, setIsQuickOrderOpen] = useState(false)

  const isInCart = items.some((item) => item.product.id === product.id)

  const handleAdd = () => {
    addItem(product, quantity)
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  const handleDecrease = () => {
    if (quantity > 1) setQuantity(quantity - 1)
  }

  const handleIncrease = () => {
    if (quantity < product.stockQuantity) setQuantity(quantity + 1)
  }

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10)
    if (!isNaN(value) && value >= 1 && value <= product.stockQuantity) {
      setQuantity(value)
    }
  }

  if (product.stockQuantity === 0) {
    return (
      <button className={styles.button} disabled>
        Немає в наявності
      </button>
    )
  }

  return (
    <>
      <div className={styles.wrapper}>
        {!isInCart && (
          <div className={styles.quantitySelector}>
            <button
              type="button"
              className={styles.quantityBtn}
              onClick={handleDecrease}
              disabled={quantity <= 1}
            >
              −
            </button>
            <input
              type="number"
              className={styles.quantityInput}
              value={quantity}
              onChange={handleQuantityChange}
              min={1}
              max={product.stockQuantity}
            />
            <button
              type="button"
              className={styles.quantityBtn}
              onClick={handleIncrease}
              disabled={quantity >= product.stockQuantity}
            >
              +
            </button>
          </div>
        )}

        {isInCart ? (
          <Link href="/checkout" className={styles.checkoutBtn}>
            В кошику. Оформити замовлення
          </Link>
        ) : (
          <button className={`${styles.button} ${isAdded ? styles.added : ''}`} onClick={handleAdd}>
            {isAdded ? 'Додано ✓' : 'Додати в кошик'}
          </button>
        )}
      </div>

      <button
        type="button"
        className={styles.quickOrderBtn}
        onClick={() => setIsQuickOrderOpen(true)}
      >
        Купити в 1 клік
      </button>

      <QuickOrderModal
        isOpen={isQuickOrderOpen}
        onClose={() => setIsQuickOrderOpen(false)}
        product={{
          id: product.id,
          name: product.name,
          price: product.price,
        }}
        quantity={quantity}
      />
    </>
  )
}
