'use client'

import { useState } from 'react'
import Link from 'next/link'
import styles from '../auth.module.css'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isForgotPassword, setIsForgotPassword] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))

        // Payload повертає помилку в errors[0].message (або в message)
        const messages: string[] = []
        if (data?.errors && Array.isArray(data.errors)) {
          data.errors.forEach((err: any) => {
            if (err?.message) messages.push(String(err.message))
          })
        }
        if (data?.message) messages.push(String(data.message))

        const combined = messages.join(' ').toLowerCase()

        // Перевіряємо українські та англійські варіанти
        if (
          combined.includes('підтверд') ||
          combined.includes('пошт') ||
          combined.includes('verify') ||
          combined.includes('not verified') ||
          combined.includes('unverified') ||
          combined.includes('verification')
        ) {
          throw new Error(
            'Ваш email не підтверджено. Будь ласка, перевірте пошту та перейдіть за посиланням для підтвердження.',
          )
        }

        throw new Error('Невірний email або пароль')
      }

      window.location.href = '/profile'
    } catch (err: any) {
      setError(err.message)
      setIsLoading(false)
    }
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('/api/users/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      if (!res.ok) {
        throw new Error('Помилка відправки листа')
      }

      setResetSent(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBackToLogin = () => {
    setIsForgotPassword(false)
    setResetSent(false)
    setError('')
  }

  if (resetSent) {
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <h1>Лист надіслано</h1>
          <p className={styles.successText}>
            Ми надіслали лист на вашу пошту з посиланням для скидання паролю. Будь ласка, перевірте
            пошту.
          </p>
          <button onClick={handleBackToLogin} className={styles.btnLink}>
            Повернутися до входу
          </button>
        </div>
      </div>
    )
  }

  if (isForgotPassword) {
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <h1>Відновлення паролю</h1>
          {error && <p className={styles.error}>{error}</p>}
          <form onSubmit={handleForgotPassword} className={styles.form}>
            <div className={styles.field}>
              <label>Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" disabled={isLoading} className={styles.btn}>
              {isLoading ? 'Відправка...' : 'Надіслати посилання'}
            </button>
          </form>
          <p className={styles.switchLink}>
            <button onClick={handleBackToLogin} className={styles.linkBtn}>
              Повернутися до входу
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <h1>Вхід</h1>
        {error && <p className={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className={styles.field}>
            <label>Пароль</label>
            <div className={styles.passwordWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Приховати пароль' : 'Показати пароль'}
              >
                <svg width="20" height="20" aria-hidden="true">
                  <use href={showPassword ? '/sprite.svg#icon-eye-off' : '/sprite.svg#icon-eye'} />
                </svg>
              </button>
            </div>
          </div>
          <button type="submit" disabled={isLoading} className={styles.btn}>
            {isLoading ? 'Вхід...' : 'Увійти'}
          </button>
        </form>
        <p className={styles.switchLink}>
          Немає акаунту? <Link href="/register">Зареєструватися</Link>
        </p>
        <p className={styles.switchLink}>
          <button onClick={() => setIsForgotPassword(true)} className={styles.linkBtn}>
            Забули пароль?
          </button>
        </p>
      </div>
    </div>
  )
}
