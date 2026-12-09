import Link from 'next/link'
import styles from './Header.module.css'

export function Header() {
  return (
    <header className={styles.header}>
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '100%',
        }}
      >
        <Link href="/" className={styles.logo}>
          Auto<span>Parts</span>
        </Link>

        <nav className={styles.nav}>
          <Link href="/catalog">Каталог</Link>
          <Link href="/brands">Бренди</Link>
          <Link href="/about">Про нас</Link>
          <Link href="/contacts">Контакти</Link>
        </nav>

        <div className={styles.actions}>
          <Link href="/cart" className={styles.cart}>
            Кошик (0)
          </Link>
        </div>
      </div>
    </header>
  )
}
