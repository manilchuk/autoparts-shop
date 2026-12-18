import type { Metadata } from 'next'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'Про нас',
  description:
    'ТОВ «АГРОТЕХСЕЙЛ ПЛЮС» — надійний постачальник запчастин та шин для сільськогосподарської й вантажної техніки в Україні.',
}

export default function AboutPage() {
  return (
    <div className={`container ${styles.about}`}>
      <h1 className={styles.title}>Про нас</h1>

      <p className={styles.lead}>
        ТОВ «АГРОТЕХСЕЙЛ ПЛЮС» — надійний постачальник запчастин та шин для сільськогосподарської й
        вантажної техніки в Україні.
      </p>

      <p className={styles.lead}>
        Ми пропонуємо один із найширших асортиментів запчастин та шин від провідних світових
        виробників. Пряма співпраця із заводами дозволяє нам гарантувати оригінальність, високу
        якість продукції та чесні ціни без зайвих посередників.
      </p>

      <p className={styles.lead}>
        Ми розуміємо, наскільки дорого коштує простій техніки в сезон, тому забезпечуємо оперативну
        відправку замовлень у понад 11 400 населених пунктів по всій Україні перевіреними
        логістичними службами. Працюємо з ПДВ та надаємо повний пакет документів. Цінуємо кожного
        партнера і робимо все, щоб співпраця з нами була зручною, швидкою та вигідною.
      </p>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>Інформація про компанію</h2>
        <dl className={styles.infoList}>
          <div className={styles.infoRow}>
            <dt>Назва:</dt>
            <dd>АГРОТЕХСЕЙЛ ПЛЮС</dd>
          </div>
          <div className={styles.infoRow}>
            <dt>Тип компанії:</dt>
            <dd>Торгова компанія, Компанія, що надає послуги, Виробник, Дистриб'ютор / Реселер</dd>
          </div>
        </dl>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>Організаційно-правова форма та капітал</h2>
        <dl className={styles.infoList}>
          <div className={styles.infoRow}>
            <dt>Рік заснування:</dt>
            <dd>2014</dd>
          </div>
          <div className={styles.infoRow}>
            <dt>Організаційно-правова форма:</dt>
            <dd>Товариство з обмеженою відповідальністю</dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
