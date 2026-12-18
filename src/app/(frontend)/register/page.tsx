import type { Metadata } from 'next'
import { RegisterForm } from './RegisterForm'

export const metadata: Metadata = {
  title: 'Реєстрація',
  description: 'Реєстрація нового користувача в АГРОТЕХСЕЙЛ ПЛЮС.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function RegisterPage() {
  return <RegisterForm />
}
