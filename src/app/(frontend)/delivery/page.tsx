import styles from './page.module.css'

const deliveryMethods = [
  {
    name: 'Нова Пошта',
    badge: 'Безкоштовно за умови',
    details:
      'Безкоштовно при вартості замовлення від 100 000 ₴. Післяплата "Нова Пошта" по мінімальній передоплаті на суму доставки.',
  },
  {
    name: 'Самовивіз',
    details: 'м. Вишневе (адресу уточнюйте у менеджера).',
  },
  {
    name: 'SAT',
    badge: 'Безкоштовно за умови',
    details: 'Безкоштовно при вартості замовлення від 50 000 ₴.',
  },
  {
    name: "Доставка кур'єром",
    badge: 'Безкоштовно за умови',
    details: 'Безкоштовно при вартості замовлення від 100 000 ₴.',
  },
]

const paymentMethods = [
  {
    name: 'Післяплата',
    details: 'Післяплата "Нова Пошта" по мінімальній передоплаті на суму доставки.',
  },
  {
    name: 'Оплата на рахунок',
    details:
      'IBAN: UA743077700000026005411147067, ЄДРПОУ 3186803922, АТ «А-БАНК», МФО 307770, ФОП ПЕТРИЧЕНКО ЮЛІЯ СЕРГІЇВНА',
  },
  {
    name: 'Оплата за реквізитами',
    details:
      'IBAN: UA743077700000026005411147067, ЄДРПОУ 3186803922, АТ «А-БАНК», МФО 307770, ФОП ПЕТРИЧЕНКО ЮЛІЯ СЕРГІЇВНА',
  },
  {
    name: 'Готівкою',
    details: 'Оплата готівкою при отриманні або в офісі.',
  },
]

export default function DeliveryPage() {
  return (
    <div className={`container ${styles.delivery}`}>
      <h1 className={styles.title}>Умови доставки та оплати</h1>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>Способи доставки</h2>
        <ul className={styles.list}>
          {deliveryMethods.map((m) => (
            <li key={m.name} className={styles.listItem}>
              <div className={styles.itemHeader}>
                <span className={styles.itemName}>{m.name}</span>
                {m.badge && <span className={styles.badge}>{m.badge}</span>}
              </div>
              <p className={styles.itemDetails}>{m.details}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>Способи оплати</h2>
        <ul className={styles.list}>
          {paymentMethods.map((m) => (
            <li key={m.name} className={styles.listItem}>
              <div className={styles.itemHeader}>
                <span className={styles.itemName}>{m.name}</span>
              </div>
              <p className={styles.itemDetails}>{m.details}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
