'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import styles from './Header.module.css'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { totalItems } = useCart()
  const [mounted, setMounted] = useState(false)

  // Запобігаємо гідратації (бо localStorage доступний лише на клієнті)
  useEffect(() => {
    setMounted(true)
  }, [])

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMenuOpen])

  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerContent}`}>
        <Link href="/" className={styles.logo} onClick={() => setIsMenuOpen(false)}>
          Auto<span>Parts</span>
        </Link>

        <nav className={styles.desktopNav}>
          <Link href="/catalog">Каталог</Link>
          <Link href="/brands">Бренди</Link>
          <Link href="/about">Про нас</Link>
          <Link href="/contacts">Контакти</Link>
        </nav>

        <div className={styles.actions}>
          <Link href="/cart" className={styles.cart}>
            Кошик ({mounted ? totalItems : 0})
          </Link>

          <button
            className={`${styles.burger} ${isMenuOpen ? styles.burgerActive : ''}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      <div className={`${styles.mobileMenu} ${isMenuOpen ? styles.mobileMenuOpen : ''}`}>
        <nav className={styles.mobileNav}>
          <Link href="/catalog" onClick={toggleMenu}>
            Каталог
          </Link>
          <Link href="/brands" onClick={toggleMenu}>
            Бренди
          </Link>
          <Link href="/about" onClick={toggleMenu}>
            Про нас
          </Link>
          <Link href="/contacts" onClick={toggleMenu}>
            Контакти
          </Link>
        </nav>
      </div>
    </header>
  )
}
