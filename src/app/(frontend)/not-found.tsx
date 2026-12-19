import Link from 'next/link'
import styles from './not-found.module.css'

export default function NotFound() {
  return (
    <div className={`container ${styles.notFound}`}>
      <div className={styles.content}>
        <div className={styles.code}>404</div>
        <h1 className={styles.title}>Сторінку не знайдено</h1>
        <p className={styles.description}>
          На жаль, сторінка, яку ви шукаєте, не існує або була переміщена. Можливо, ви перейшли за
          застарілим посиланням або помилилися в адресі.
        </p>
        <Link href="/" className={styles.button}>
          Повернутися на головну
        </Link>
      </div>
    </div>
  )
}
