'use client'

import { useRouter } from 'next/navigation'
import styles from './LogoutButton.module.css'

export function LogoutButton() {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await fetch('/api/users/logout', {
        method: 'POST',
      })

      // Повне перезавантаження сторінки для оновлення стану Хедера
      window.location.href = '/'
    } catch (error) {
      console.error('Logout failed', error)
    }
  }

  return (
    <button onClick={handleLogout} className={styles.logoutBtn}>
      Вийти
    </button>
  )
}
