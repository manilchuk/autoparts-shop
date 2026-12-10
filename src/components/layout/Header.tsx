'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import { LogoutButton } from '@/components/auth/LogoutButton'
import styles from './Header.module.css'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { totalItems } = useCart()
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    setMounted(true)

    // Перевіряємо, чи є авторизований користувач
    fetch('/api/users/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user)
      })
      .catch(() => {})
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
          {mounted &&
            (user ? (
              <div className={styles.userActions}>
                <Link href="/profile" className={styles.profileLink}>
                  {user.firstName || user.email}
                </Link>
                <LogoutButton />
              </div>
            ) : (
              <Link href="/login" className={styles.loginLink}>
                Увійти
              </Link>
            ))}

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

          <div className={styles.mobileDivider}></div>

          {user ? (
            <>
              <Link href="/profile" onClick={toggleMenu}>
                Особистий кабінет
              </Link>
              <div onClick={toggleMenu}>
                <LogoutButton />
              </div>
            </>
          ) : (
            <Link href="/login" onClick={toggleMenu}>
              Увійти / Зареєструватися
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
