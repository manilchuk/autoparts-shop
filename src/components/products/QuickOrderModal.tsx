'use client'

import { useState, useEffect, useRef } from 'react'
import styles from './QuickOrderModal.module.css'

interface QuickOrderModalProps {
  isOpen: boolean
  onClose: () => void
  product: {
    id: number
    name: string
    price: number
  }
  quantity: number
}

export function QuickOrderModal({ isOpen, onClose, product, quantity }: QuickOrderModalProps) {
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = 'unset'
      setIsSuccess(false)
      setError('')
    }

    return () => {
      document.body.style.overflow = 'unset'
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('/api/quick-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          productId: product.id,
          productName: product.name,
          quantity,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Помилка відправки')
      }

      setIsSuccess(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div className={styles.modal} ref={modalRef}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Закрити">
          &times;
        </button>

        <h2 className={styles.title}>Купити в 1 клік</h2>

        {isSuccess ? (
          <div className={styles.successBlock}>
            <p>Дякуємо! Наш менеджер зв'яжеться з вами найближчим часом.</p>
            <button onClick={onClose} className={styles.submitBtn}>
              Закрити
            </button>
          </div>
        ) : (
          <>
            <div className={styles.productInfo}>
              <p className={styles.productName}>{product.name}</p>
              <p className={styles.productPrice}>
                {product.price} ₴ × {quantity} = {product.price * quantity} ₴
              </p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label>Ваш номер телефону *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+38 (0__) --_"
                />
              </div>
              {error && <p className={styles.error}>{error}</p>}
              <button type="submit" disabled={isLoading} className={styles.submitBtn}>
                {isLoading ? 'Відправка...' : 'Передзвоніть мені'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
