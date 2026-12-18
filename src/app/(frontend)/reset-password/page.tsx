import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ResetPasswordClient } from './ResetPasswordClient'
import styles from '../auth.module.css'

export const metadata: Metadata = {
  title: 'Скидання паролю',
  description: 'Скидання паролю для вашого облікового запису.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className={styles.authPage}>Завантаження...</div>}>
      <ResetPasswordClient />
    </Suspense>
  )
}
