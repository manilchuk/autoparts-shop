import type { Metadata } from 'next'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'Контакти',
  description:
    'Контактна інформація АГРОТЕХСЕЙЛ ПЛЮС. Телефони менеджерів, email, адреса, месенджери.',
}

const managers = [
  { name: 'Іван', phone: '+380674600995' },
  { name: 'Віктор', phone: '+380674602257' },
  { name: 'Світлана', phone: '+380676737172' },
]

const getPhoneWithoutPlus = (phone: string) => phone.replace('+', '')

export default function ContactsPage() {
  return (
    <div className={`container ${styles.contacts}`}>
      <h1 className={styles.title}>Контакти</h1>

      <section className={styles.section}>
        <dl className={styles.infoList}>
          <div className={styles.infoRow}>
            <dt>Назва:</dt>
            <dd>АГРОТЕХСЕЙЛ ПЛЮС</dd>
          </div>
          <div className={styles.infoRow}>
            <dt>Адреса:</dt>
            <dd>Вишневе, Україна</dd>
          </div>
          <div className={styles.infoRow}>
            <dt>Email:</dt>
            <dd>
              <a href="mailto:v.euroshina@gmail.com" className={styles.link}>
                v.euroshina@gmail.com
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>Менеджери:</h2>
        <div className={styles.managersList}>
          {managers.map((manager) => {
            const phoneClean = getPhoneWithoutPlus(manager.phone)
            return (
              <div key={manager.phone} className={styles.managerCard}>
                <div className={styles.managerInfo}>
                  <span className={styles.managerName}>{manager.name}</span>
                  <a href={`tel:${manager.phone}`} className={styles.managerPhone}>
                    {manager.phone}
                  </a>
                </div>
                <div className={styles.managerIcons}>
                  <a
                    href={`viber://chat?number=%2B${phoneClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.messengerIcon}
                    aria-label={`Viber ${manager.name}`}
                  >
                    <img src="/images/contacts/viber.webp" alt="Viber" width={28} height={28} />
                  </a>
                  <a
                    href={`https://t.me/+${phoneClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.messengerIcon}
                    aria-label={`Telegram ${manager.name}`}
                  >
                    <img
                      src="/images/contacts/telegram.webp"
                      alt="Telegram"
                      width={28}
                      height={28}
                    />
                  </a>
                  <a
                    href={`https://wa.me/${phoneClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.messengerIcon}
                    aria-label={`WhatsApp ${manager.name}`}
                  >
                    <img
                      src="/images/contacts/whatsapp.webp"
                      alt="WhatsApp"
                      width={28}
                      height={28}
                    />
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>Як нас знайти:</h2>
        <p className={styles.address}>Київська обл., м. Вишневе</p>
        <div className={styles.mapWrapper}>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d580.7475896387296!2d30.372208164007624!3d50.39169222325817!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4ca2d7464876b%3A0xf2b7bd1b20e55b56!2z0LLRg9C70LjRhtGPINCE0LLRgNC-0L_QtdC50YHRjNC60LAsIDE1LCDQvtGE0ZbRgS0xMywg0JLQuNGI0L3QtdCy0LUsINCa0LjRl9Cy0YHRjNC60LAg0L7QsdC70LDRgdGC0YwsIDA4MTMy!5e0!3m2!1suk!2sua!4v1797268964474!5m2!1suk!2sua"
            width="600"
            height="450"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            title="Мапа: як нас знайти"
          />
        </div>
      </section>
    </div>
  )
}
