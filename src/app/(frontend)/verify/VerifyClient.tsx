'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import styles from '../auth.module.css'

export function VerifyClient() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setError('Посилання недійсне. Відсутній токен.')
      return
    }

    const verifyEmail = async () => {
      try {
        const res = await fetch(`/api/users/verify/${token}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(data.message || 'Помилка підтвердження')
        }

        setStatus('success')
      } catch (err: any) {
        setStatus('error')
        setError(err.message)
      }
    }

    verifyEmail()
  }, [token])

  if (status === 'loading') {
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <h1>Підтвердження email...</h1>
          <p className={styles.successText}>Зачекайте, будь ласка.</p>
        </div>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <h1>Email підтверджено!</h1>
          <p className={styles.successText}>Ваш акаунт активовано. Тепер ви можете увійти.</p>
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
        <h1>Помилка підтвердження</h1>
        <p className={styles.error}>{error}</p>
        <Link href="/login" className={styles.btnLink}>
          Повернутися до входу
        </Link>
      </div>
    </div>
  )
}
