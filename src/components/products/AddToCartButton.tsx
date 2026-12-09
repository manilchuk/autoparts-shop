'use client'

import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import type { Product } from '@/payload-types'
import styles from './AddToCartButton.module.css'

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart()
  const [isAdded, setIsAdded] = useState(false)

  const handleAdd = () => {
    addItem(product)
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  return (
    <button
      className={`${styles.button} ${isAdded ? styles.added : ''}`}
      onClick={handleAdd}
      disabled={product.stockQuantity === 0}
    >
      {isAdded ? 'Додано ✓' : 'Додати в кошик'}
    </button>
  )
}
