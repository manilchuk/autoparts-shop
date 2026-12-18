'use client'

import { useState } from 'react'
import { CallbackModal } from './CallbackModal'
import styles from './FloatingCallbackButton.module.css'

export function FloatingCallbackButton() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        className={styles.floatingBtn}
        onClick={() => setIsOpen(true)}
        aria-label="Підібрати за фото/номером"
      >
        <span className={styles.icon}>📷</span>
        <span className={styles.text}>
          Підібрати <br /> за фото/номером
        </span>
      </button>

      <CallbackModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}
