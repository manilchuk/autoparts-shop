import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './styles.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Providers } from '@/components/Providers'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'https://atsp.com.ua'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'АГРОТЕХСЕЙЛ ПЛЮС — Запчастини для сільгосптехніки та вантажівок',
    template: '%s | АГРОТЕХСЕЙЛ ПЛЮС',
  },
  description:
    'Надійний постачальник запчастин та шин для сільськогосподарської й вантажної техніки в Україні. Прямі поставки від заводів, доставка по всій Україні.',
  keywords: [
    'запчастини',
    'шини',
    'сільгосптехніка',
    'вантажівки',
    'трактори',
    'агротехніка',
    'диски',
    'камери',
    'МТЗ',
    'Т-150',
  ],
  authors: [{ name: 'АГРОТЕХСЕЙЛ ПЛЮС' }],
  creator: 'АГРОТЕХСЕЙЛ ПЛЮС',
  publisher: 'АГРОТЕХСЕЙЛ ПЛЮС',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    url: SITE_URL,
    siteName: 'АГРОТЕХСЕЙЛ ПЛЮС',
    title: 'АГРОТЕХСЕЙЛ ПЛЮС — Запчастини для сільгосптехніки та вантажівок',
    description:
      'Надійний постачальник запчастин та шин для сільськогосподарської й вантажної техніки в Україні.',
    images: [
      {
        url: '/images/OG-image.webp',
        width: 1200,
        height: 630,
        alt: 'АГРОТЕХСЕЙЛ ПЛЮС',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'АГРОТЕХСЕЙЛ ПЛЮС — Запчастини для сільгосптехніки та вантажівок',
    description:
      'Надійний постачальник запчастин та шин для сільськогосподарської й вантажної техніки в Україні.',
    images: ['/images/OG-image.webp'],
  },
  icons: {
    icon: '/favicon.ico',
  },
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
