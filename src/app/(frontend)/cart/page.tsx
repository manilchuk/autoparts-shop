import type { Metadata } from 'next'
import { CartClient } from './CartClient'

export const metadata: Metadata = {
  title: 'Кошик',
  description: 'Ваш кошик. Перевірте обрані товари перед оформленням замовлення.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function CartPage() {
  return <CartClient />
}
