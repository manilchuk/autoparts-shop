'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import styles from '../auth.module.css'

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    if (!token) {
      setError('Посилання недійсне. Запросіть нове посилання для скидання паролю.')
    }
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    if (password !== confirmPassword) {
      setError('Паролі не співпадають')
      setIsLoading(false)
      return
    }

    if (password.length < 8) {
      setError('Пароль має містити щонайменше 8 символів')
      setIsLoading(false)
      return
    }

    try {
      const res = await fetch('/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Помилка скидання паролю')
      }

      setIsSuccess(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <h1>Пароль змінено!</h1>
          <p className={styles.successText}>
            Ваш пароль успішно змінено. Тепер ви можете увійти з новим паролем.
          </p>
          <Link href="/login" className={styles.btnLink}>
            Перейти до входу
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <h1>Скидання паролю</h1>
        {error && <p className={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Новий пароль *</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label>Підтвердіть пароль *</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <button type="submit" disabled={isLoading} className={styles.btn}>
            {isLoading ? 'Збереження...' : 'Зберегти новий пароль'}
          </button>
        </form>
        <p className={styles.switchLink}>
          <Link href="/login">Повернутися до входу</Link>
        </p>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className={styles.authPage}>Завантаження...</div>}>
      <ResetPasswordContent />
    </Suspense>
  )
}
