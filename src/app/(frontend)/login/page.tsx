import type { Metadata } from 'next'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = {
  title: 'Вхід',
  description: 'Вхід до особистого кабінету АГРОТЕХСЕЙЛ ПЛЮС.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function LoginPage() {
  return <LoginForm />
}
