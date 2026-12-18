'use client'

import { useState, useEffect, useRef } from 'react'
import styles from './CallbackModal.module.css'

interface CallbackModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CallbackModal({ isOpen, onClose }: CallbackModalProps) {
  const [phone, setPhone] = useState('')
  const [query, setQuery] = useState('')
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
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, query }),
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

        <h2 className={styles.title}>Швидкий підбір запчастин і шин</h2>
        <p className={styles.subtitle}>
          Напишіть нам у месенджер (можна одразу скинути фото запчастини чи шини)
        </p>

        {isSuccess ? (
          <div className={styles.successBlock}>
            <p>Дякуємо! Наш менеджер зв'яжеться з вами найближчим часом.</p>
            <button onClick={onClose} className={styles.submitBtn}>
              Закрити
            </button>
          </div>
        ) : (
          <>
            <div className={styles.messengerBlock}>
              <h3 className={styles.blockTitle}>Швидкий зв'язок</h3>
              <div className={styles.messengerButtons}>
                <a
                  href="viber://chat?number=%2B380674600995"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.viberBtn}
                >
                  <img src="/images/contacts/viber.webp" alt="Viber" width={24} height={24} />
                  Написати у Viber
                </a>
                <a
                  href="https://t.me/+380674600995"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.telegramBtn}
                >
                  <img src="/images/contacts/telegram.webp" alt="Telegram" width={24} height={24} />
                  Написати в Telegram
                </a>
              </div>
            </div>

            <div className={styles.formBlock}>
              <h3 className={styles.blockTitle}>Форма заявки</h3>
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
                <div className={styles.field}>
                  <label>Що потрібно підібрати?</label>
                  <textarea
                    rows={3}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Артикул, марка техніки або розмір шини (наприклад: 15.5R38)."
                  />
                </div>
                {error && <p className={styles.error}>{error}</p>}
                <button type="submit" disabled={isLoading} className={styles.submitBtn}>
                  {isLoading ? 'Відправка...' : 'Підібрати та передзвонити'}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
