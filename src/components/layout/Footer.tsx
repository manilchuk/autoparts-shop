import styles from './Footer.module.css'

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <p>&copy; {new Date().getFullYear()} AutoParts Shop. Всі права захищені.</p>
      </div>
    </footer>
  )
}
