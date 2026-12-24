import Image from 'next/image'
import Link from 'next/link'
import styles from './Footer.module.css'

const handset =
  'M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200c.3-.3.7-.4 1-.2 1.100.4 2.300.6 3.600.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.3 0 .7-.2 1l-2.300 2.2Z'

const socials = [
  {
    label: 'Telegram',
    href: 'https://t.me/+380674600995',
    icon: (
      <path
        fillRule="evenodd"
        d="M21.500 4.100 2.900 11.300c-1.100.5-1 1.200.1 1.500l4.700 1.500 1.800 5.600c.2.600.6.700 1.100.3l2.600-2.200 4.900 3.600c.9.5 1.500.2 1.700-.8l3.1-15.100c.3-1.300-.5-1.900-1.4-1.6ZM9.700 14l8.200-5.200c.4-.2.700 0 .4.3l-6.800 6.200-.3 2.800L9.700 14Z"
      />
    ),
  },
  {
    label: 'Viber',
    href: 'viber://chat?number=%2B380674600995',
    icon: (
      <>
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.800"
          strokeLinejoin="round"
          d="M7 3h10a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-5l-4 3.500V18H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z"
        />
        <path d={handset} transform="translate(6.500 6.500) scale(0.4)" />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.500"
          strokeLinecap="round"
          d="M13 6.500a4.500 4.500 0 0 1 4.500 4.500"
        />
      </>
    ),
  },
  {
    label: 'WhatsApp',
    href: 'https://wa.me/380674600995',
    icon: (
      <>
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          d="M12 3a9 9 0 0 0-7.800 13.500L3 21l4.600-1.200A9 9 0 1 0 12 3Z"
        />
        <path d={handset} transform="translate(7 7) scale(0.42)" />
      </>
    ),
  },
]

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <Link href="/" className={styles.logoLink} aria-label="Агротехсейл Плюс — на головну">
          <Image
            src="/logo1.webp"
            alt="ATS Агротехсейл Плюс"
            width={200}
            height={60}
            unoptimized
            className={styles.logo}
          />
        </Link>

        <a href="tel:+380674600995" className={styles.phone}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={handset} />
          </svg>
          +380 (67) 460-09-95
        </a>

        <ul className={styles.socials}>
          {socials.map(({ label, href, icon }) => (
            <li key={label}>
              <a
                href={href}
                className={styles.social}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {icon}
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="container">
        <p className={styles.copyright}>
          &copy; {new Date().getFullYear()} АГРОТЕХСЕЙЛ ПЛЮС. Всі права захищені.{' '}
          <Link href="/warranty" className={styles.privacyLink}>
            Гарантія та повернення
          </Link>
          {' · '}
          <Link href="/privacy" className={styles.privacyLink}>
            Політика конфіденційності
          </Link>
        </p>
      </div>
    </footer>
  )
}
