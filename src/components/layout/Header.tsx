'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '@/context/CartContext'
import { LogoutButton } from '@/components/auth/LogoutButton'
import { ScheduleModal } from './ScheduleModal'
import styles from './Header.module.css'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<any>(null)

  const { totalItems } = useCart()

  useEffect(() => {
    setMounted(true)

    fetch('/api/users/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <>
      <header className={styles.header}>
        <div className={styles.topBar}>
          <div className={`container ${styles.topBarContent}`}>
            <span className={styles.phone}>+380 (67) 460-09-95</span>

            <button className={styles.grafikBtn} onClick={() => setIsScheduleOpen(true)}>
              Графік роботи
            </button>
          </div>
        </div>

        <div className={`container ${styles.headerContent}`}>
          <Link href="/" className={styles.logo} onClick={closeMenu}>
            <Image
              src="/logo1.webp"
              alt="ATS АгроТехСейл"
              width={200}
              height={80}
              priority
              className={styles.logoImage}
            />
          </Link>

          <nav className={styles.desktopNav}>
            <Link href="/catalog">Товари та послуги</Link>
            <Link href="/delivery">Доставка та оплата</Link>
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
              aria-label={isMenuOpen ? 'Закрити меню' : 'Відкрити меню'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          className={`${styles.mobileMenu} ${isMenuOpen ? styles.mobileMenuOpen : ''}`}
        >
          <nav className={styles.mobileNav}>
            <Link href="/catalog" onClick={closeMenu}>
              Товари та послуги
            </Link>

            <Link href="/delivery" onClick={closeMenu}>
              Доставка та оплата
            </Link>

            <Link href="/about" onClick={closeMenu}>
              Про нас
            </Link>

            <Link href="/contacts" onClick={closeMenu}>
              Контакти
            </Link>

            <div className={styles.mobileDivider}></div>

            {user ? (
              <>
                <Link href="/profile" onClick={closeMenu}>
                  Особистий кабінет
                </Link>

                <div onClick={closeMenu}>
                  <LogoutButton />
                </div>
              </>
            ) : (
              <Link href="/login" onClick={closeMenu}>
                Увійти / Зареєструватися
              </Link>
            )}
          </nav>
        </div>
      </header>

      <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} />
    </>
  )
}
