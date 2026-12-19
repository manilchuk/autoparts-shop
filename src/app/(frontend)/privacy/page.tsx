import type { Metadata } from 'next'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'Політика конфіденційності',
  description:
    'Політика конфіденційності АГРОТЕХСЕЙЛ ПЛЮС. Як ми збираємо, використовуємо та захищаємо ваші персональні дані.',
  robots: {
    index: true,
    follow: true,
  },
}

export default function PrivacyPage() {
  return (
    <div className={`container ${styles.privacy}`}>
      <h1 className={styles.title}>Політика конфіденційності</h1>

      <p className={styles.updated}>Останнє оновлення: 19 грудня 2026 року</p>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>1. Загальні положення</h2>
        <p>
          Ця Політика конфіденційності (далі — «Політика») описує, як ТОВ «АГРОТЕХСЕЙЛ ПЛЮС» (далі —
          «Компанія», «ми», «нас») збирає, використовує, зберігає та захищає персональні дані
          користувачів сайту <strong>atsp.com.ua</strong> (далі — «Сайт»).
        </p>
        <p>
          Використовуючи Сайт, ви погоджуєтеся з умовами цієї Політики. Якщо ви не погоджуєтеся,
          будь ласка, припиніть використання Сайту.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>2. Які дані ми збираємо</h2>
        <p>Ми можемо збирати такі персональні дані:</p>
        <ul className={styles.list}>
          <li>
            <strong>Контактні дані:</strong> ім'я, прізвище, email, номер телефону.
          </li>
          <li>
            <strong>Дані доставки:</strong> населений пункт, відділення Нової Пошти, адреса.
          </li>
          <li>
            <strong>Дані замовлення:</strong> історія замовлень, обрані товари, суми.
          </li>
          <li>
            <strong>Технічні дані:</strong> IP-адреса, тип браузера, cookie, дані про відвідування.
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>3. Як ми використовуємо дані</h2>
        <p>Ми використовуємо ваші дані для:</p>
        <ul className={styles.list}>
          <li>Обробки та виконання замовлень.</li>
          <li>Зв'язку з вами щодо замовлень (email, телефон, Telegram, Viber).</li>
          <li>Надсилання повідомлень про статус замовлення.</li>
          <li>Покращення роботи Сайту та обслуговування.</li>
          <li>Виконання вимог законодавства України.</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>4. Передача даних третім особам</h2>
        <p>Ми можемо передавати ваші дані:</p>
        <ul className={styles.list}>
          <li>
            <strong>Службам доставки:</strong> Нова Пошта, SAT — для доставки замовлень.
          </li>
          <li>
            <strong>Платіжним провайдерам:</strong> для обробки оплати.
          </li>
          <li>
            <strong>Державним органам:</strong> на вимогу згідно із законодавством України.
          </li>
        </ul>
        <p>Ми не продаємо ваші персональні дані третім особам.</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>5. Зберігання та захист даних</h2>
        <p>
          Ваші дані зберігаються на захищених серверах. Ми вживаємо технічних та організаційних
          заходів для захисту даних від несанкціонованого доступу, зміни, розкриття або знищення.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>6. Ваші права</h2>
        <p>Ви маєте право:</p>
        <ul className={styles.list}>
          <li>Отримати інформацію про те, які ваші дані ми зберігаємо.</li>
          <li>Вимагати виправлення неточних даних.</li>
          <li>
            Вимагати видалення ваших даних (крім випадків, коли ми зобов'язані зберігати їх згідно
            із законом).
          </li>
          <li>Відмовитися від отримання маркетингових повідомлень.</li>
        </ul>
        <p>
          Для реалізації ваших прав зв'яжіться з нами за email:{' '}
          <a href="mailto:v.euroshina@gmail.com" className={styles.link}>
            v.euroshina@gmail.com
          </a>
          .
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>7. Cookies</h2>
        <p>
          Сайт використовує cookies для збереження кошика, налаштувань та аналітики. Ви можете
          вимкнути cookies у налаштуваннях браузера, але це може вплинути на роботу Сайту.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>8. Зміни до Політики</h2>
        <p>
          Ми можемо оновлювати цю Політику. Актуальна версія завжди доступна на цій сторінці. Дата
          останнього оновлення вказана вгорі.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>9. Контакти</h2>
        <p>Якщо у вас є питання щодо цієї Політики, зв'яжіться з нами:</p>
        <ul className={styles.list}>
          <li>
            <strong>Email:</strong>{' '}
            <a href="mailto:v.euroshina@gmail.com" className={styles.link}>
              v.euroshina@gmail.com
            </a>
          </li>
          <li>
            <strong>Телефон:</strong>{' '}
            <a href="tel:+380674600995" className={styles.link}>
              +380 (67) 460-09-95
            </a>
          </li>
          <li>
            <strong>Адреса:</strong> м. Вишневе, Київська обл., Україна
          </li>
        </ul>
      </section>
    </div>
  )
}
