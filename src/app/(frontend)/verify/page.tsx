import { Suspense } from 'react'
import { VerifyClient } from './VerifyClient'
import styles from '../auth.module.css'

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className={styles.authPage}>Завантаження...</div>}>
      <VerifyClient />
    </Suspense>
  )
}
