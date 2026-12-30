'use client'

import { useState } from 'react'
import Link from 'next/link'
import styles from '../auth.module.css'

export function RegisterForm() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          role: 'customer',
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        const errorTranslations: Record<string, string> = {
          'The following field is invalid: email': 'Ця електронна адреса вже використовується',
          'An account with this email already exists': 'Користувач з такою поштою вже існує',
          'Email already exists': 'Ця електронна адреса вже використовується',
          'Password must be at least 8 characters': 'Пароль має містити щонайменше 8 символів',
          'Invalid email': 'Невірний формат електронної пошти',
          'The email address is not valid': 'Невірний формат електронної пошти',
        }

        let errorMessage = data.message || 'Помилка реєстрації'

        if (data.errors && data.errors.length > 0) {
          errorMessage = data.errors
            .map((err: any) => {
              const originalMessage = err.message || 'Невідома помилка'
              return errorTranslations[originalMessage] || originalMessage
            })
            .join('. ')
        } else if (errorTranslations[errorMessage]) {
          errorMessage = errorTranslations[errorMessage]
        }

        throw new Error(errorMessage)
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Функція для валідації паролю українською
  const handlePasswordInvalid = (e: React.FormEvent<HTMLInputElement>) => {
    const input = e.currentTarget
    if (input.validity.tooShort) {
      input.setCustomValidity(
        `Пароль має містити щонайменше 8 символів (ви ввели ${input.value.length})`,
      )
    } else {
      input.setCustomValidity('')
    }
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.currentTarget.setCustomValidity('')
    handleChange(e)
  }

  if (success) {
    return (
      <div className={styles.authPage}>
        <div className={styles.authCard}>
          <h1>Реєстрація успішна!</h1>
          <p className={styles.successText}>
            Ми надіслали лист на вашу пошту для підтвердження акаунту. Будь ласка, перевірте пошту.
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
        <h1>Реєстрація</h1>
        {error && <p className={styles.error}>{error}</p>}
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Email *</label>
            <input type="email" name="email" required onChange={handleChange} />
          </div>
          <div className={styles.field}>
            <label>Пароль *</label>
            <input
              type="password"
              name="password"
              required
              minLength={8}
              onChange={handlePasswordChange}
              onInvalid={handlePasswordInvalid}
            />
          </div>
          <div className={styles.field}>
            <label>Ім'я</label>
            <input type="text" name="firstName" onChange={handleChange} />
          </div>
          <div className={styles.field}>
            <label>Прізвище</label>
            <input type="text" name="lastName" onChange={handleChange} />
          </div>
          <div className={styles.field}>
            <label>Телефон</label>
            <input type="tel" name="phone" onChange={handleChange} />
          </div>
          <button type="submit" disabled={isLoading} className={styles.btn}>
            {isLoading ? 'Реєстрація...' : 'Зареєструватися'}
          </button>
        </form>
        <p className={styles.switchLink}>
          Вже є акаунт? <Link href="/login">Увійти</Link>
        </p>
      </div>
    </div>
  )
}
