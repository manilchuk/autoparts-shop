import styles from './page.module.css'

const contacts = [
  { label: 'Назва', value: 'АГРОТЕХСЕЙЛ' },
  { label: 'Контактна особа', value: 'Іван' },
  { label: 'Адреса', value: 'Вишневе, Україна' },
  { label: 'Сайт компанії', value: 'https://atstires.prom.ua/ua/' },
  { label: 'Телефон', value: '+380 (67) 460-09-95', href: 'tel:+380674600995' },
  { label: 'Email', value: 'v.agrotyres@gmail.com', href: 'mailto:v.agrotyres@gmail.com' },
  { label: 'Telegram', value: '+380674600995', href: 'https://t.me/+380674600995' },
  { label: 'Viber', value: '+380674600995', href: 'viber://chat?number=%2B380674600995' },
  { label: 'WhatsApp', value: '+380674600995', href: 'https://wa.me/380674600995' },
]

export default function ContactsPage() {
  return (
    <div className={`container ${styles.contacts}`}>
      <h1 className={styles.title}>Контакти</h1>

      <section className={styles.section}>
        <dl className={styles.infoList}>
          {contacts.map((c) => (
            <div key={c.label} className={styles.infoRow}>
              <dt>{c.label}:</dt>
              <dd>
                {c.href ? (
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                  >
                    {c.value}
                  </a>
                ) : (
                  c.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.section}>
        <h2 className={styles.subtitle}>Як нас знайти</h2>
        <p className={styles.address}>Киевская обл. г.Вишневое</p>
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
