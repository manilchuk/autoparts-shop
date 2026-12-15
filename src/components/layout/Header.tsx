'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { LogoutButton } from '@/components/auth/LogoutButton'
import { ScheduleModal } from './ScheduleModal'
import styles from './Header.module.css'

const navItems = [
  { href: '/catalog', label: 'Товари та послуги', match: '/catalog' },
  { href: '/delivery', label: 'Доставка та оплата', match: '/delivery' },
  { href: '/about', label: 'Про нас', match: '/about' },
  { href: '/contacts', label: 'Контакти', match: '/contacts' },
]

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<any>(null)

  const { totalItems } = useCart()
  const pathname = usePathname()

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

  const isActive = (match: string) => {
    if (match === '/catalog') {
      return pathname === '/catalog' || pathname.startsWith('/catalog/')
    }
    return pathname === match || pathname.startsWith(`${match}/`)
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
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${isActive(item.match) ? styles.navLinkActive : ''}`}
              >
                {item.label}
              </Link>
            ))}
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
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={`${styles.mobileNavLink} ${isActive(item.match) ? styles.mobileNavLinkActive : ''}`}
              >
                {item.label}
              </Link>
            ))}

            <div className={styles.mobileDivider}></div>

            {user ? (
              <>
                <Link href="/profile" onClick={closeMenu} className={styles.mobileNavLink}>
                  Особистий кабінет
                </Link>

                <div onClick={closeMenu}>
                  <LogoutButton />
                </div>
              </>
            ) : (
              <Link href="/login" onClick={closeMenu} className={styles.mobileNavLink}>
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
