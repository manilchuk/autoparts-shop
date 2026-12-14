'use client'

import { useEffect, useRef } from 'react'
import styles from './ScheduleModal.module.css'

interface ScheduleModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ScheduleModal({ isOpen, onClose }: ScheduleModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  // Блокування скролу та обробка Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  // Обробка кліку по backdrop
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div className={styles.modal} ref={modalRef}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Закрити">
          &times;
        </button>

        <h2 className={styles.title}>Графік роботи</h2>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>День</th>
                <th>Години роботи</th>
                <th>Перерва</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Понеділок</td>
                <td>08:00 - 18:00</td>
                <td>13:00 - 14:00</td>
              </tr>
              <tr>
                <td>Вівторок</td>
                <td>08:00 - 18:00</td>
                <td>13:00 - 14:00</td>
              </tr>
              <tr>
                <td>Середа</td>
                <td>08:00 - 18:00</td>
                <td>13:00 - 14:00</td>
              </tr>
              <tr>
                <td>Четвер</td>
                <td>08:00 - 18:00</td>
                <td>13:00 - 14:00</td>
              </tr>
              <tr>
                <td>П'ятниця</td>
                <td>08:00 - 18:00</td>
                <td>13:00 - 14:00</td>
              </tr>
              <tr>
                <td>Субота</td>
                <td>09:00 - 14:00</td>
                <td>-</td>
              </tr>
              <tr>
                <td>Неділя</td>
                <td colSpan={2}>Вихідний</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className={styles.note}>* Час вказано для регіону: Україна, Вишневе</p>
      </div>
    </div>
  )
}
