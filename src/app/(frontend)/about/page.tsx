import styles from './page.module.css'

export default function AboutPage() {
  return (
    <div className={`container ${styles.about}`}>
      <h1 className={styles.title}>Про нас</h1>

      <p className={styles.lead}>
        Наша компанія представляє один з найширших асортиментів шин, запчастин від світових брендів.
        Ми працюємо із заводами виробниками на пряму, тому гарантуємо якість і надійність товарів,
        що ми пропонуємо. Також ми співпрацюємо з відомими компаніями з доставки товару, які
        здійснюють швидку доставку продукції в більш ніж 1500 населених пунктів України. Ми цінуємо
        свою репутацію і хочемо бачити вас серед постійних клієнтів, будьте впевнені, що ми
        докладемо максимум зусиль у вирішенні будь-яких питань і проблем, що виникли!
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
