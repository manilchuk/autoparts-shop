import type { Metadata } from 'next'
import { CheckoutClient } from './CheckoutClient'

export const metadata: Metadata = {
  title: 'Оформлення замовлення',
  description:
    'Оформлення замовлення. Заповніть контактні дані та оберіть спосіб доставки й оплати.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function CheckoutPage() {
  return <CheckoutClient />
}
