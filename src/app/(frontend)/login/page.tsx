'use client'

import { useState } from 'react'
import Link from 'next/link'
import styles from '../auth.module.css'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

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
        throw new Error('Невірний email або пароль')
      }

      // Повне перезавантаження для оновлення Хедера
      window.location.href = '/profile'
    } catch (err: any) {
      setError(err.message)
      setIsLoading(false) // Важливо скинути стан завантаження при помилці
    }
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
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" disabled={isLoading} className={styles.btn}>
            {isLoading ? 'Вхід...' : 'Увійти'}
          </button>
        </form>
        <p className={styles.switchLink}>
          Немає акаунту? <Link href="/register">Зареєструватися</Link>
        </p>
      </div>
    </div>
  )
}
