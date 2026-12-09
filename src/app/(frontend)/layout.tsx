import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './styles.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Providers } from '@/components/Providers'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: 'AutoParts Shop - Магазин автозапчастин',
  description: 'Найкращі автозапчастини для вашого авто',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className={inter.className}>
        <Providers>
          <Header />
          <main style={{ minHeight: 'calc(100vh - 200px)' }}>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
