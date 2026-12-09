import Link from 'next/link'
import styles from './page.module.css'

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>Запчастини для вашого авто</h1>
            <p className={styles.heroSubtitle}>
              Великий вибір оригінальних деталей та аналогів. Швидка доставка по всій Україні.
            </p>
            <Link href="/catalog" className={styles.heroButton}>
              Перейти до каталогу
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <div className="container">
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <h3>Швидка доставка</h3>
              <p>Відправляємо замовлення в день оплати</p>
            </div>
            <div className={styles.featureCard}>
              <h3>Гарантія якості</h3>
              <p>Тільки перевірені бренди та постачальники</p>
            </div>
            <div className={styles.featureCard}>
              <h3>Зручна оплата</h3>
              <p>Онлайн-оплата карткою або післяплата</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
