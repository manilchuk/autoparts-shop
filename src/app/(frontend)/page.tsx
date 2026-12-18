import Link from 'next/link'
import {
  ArrowIcon,
  BoltIcon,
  DeliveryIcon,
  HandshakeIcon,
  HeadsetIcon,
  ShieldIcon,
  TagIcon,
  ThumbIcon,
  TractorIcon,
  TruckIcon,
} from './icons'
import { FloatingCallbackButton } from '@/components/feedback/FloatingCallbackButton'
import styles from './page.module.css'

const heroFeatures = [
  { Icon: ShieldIcon, lines: ['Гарантія', 'на товари'] },
  { Icon: BoltIcon, lines: ['Оперативна', 'доставка'] },
  { Icon: HeadsetIcon, lines: ['Професійна', 'консультація'] },
  { Icon: HandshakeIcon, lines: ['Вигідні умови', 'для бізнесу'] },
]

const categories = [
  { Icon: TruckIcon, title: 'для вантажівок', className: styles.truck },
  { Icon: TractorIcon, title: 'для сільгосптехніки', className: styles.tractor },
]

const reasons = [
  {
    Icon: ThumbIcon,
    title: 'Тільки перевірені бренди',
    subtitle: 'Заводський оригінал та якісний аналог',
    description: 'Офіційна гарантія на запчастини та шини, сертифікати якості',
  },
  {
    Icon: TagIcon,
    title: 'Робота з ПДВ та конкурентні ціни',
    description: 'Повний пакет документів для ФГ, ТОВ і ФОП, знижки постійним клієнтам',
  },
  {
    Icon: DeliveryIcon,
    title: 'Відправка в день замовлення',
    description: 'Нова Пошта, САТ, власним транспортом або самовивіз — при замовленні до 13:00',
  },
  {
    Icon: HeadsetIcon,
    title: 'Експертний підбір шин і запчастин',
    description:
      'Підберемо модель та слойність шин, а також запчастини за каталожним номером або фото під вашу техніку',
  },
]

export default function HomePage() {
  return (
    <>
      <section className={styles.hero}>
        <div className={`container ${styles.heroContent}`}>
          <h1 className={styles.heroTitle}>
            Запчастини до <br /> сільгосптехніки <br />
            та вантажівок
          </h1>
          <p className={styles.heroSubtitle}>
            А також шини для агротехніки, спецтехніки, <br />
            вантажних і легкових авто.
          </p>
          <Link href="/catalog" className={styles.button}>
            Перейти до каталогу <ArrowIcon className={styles.arrow} />
          </Link>
        </div>

        <ul className={`container ${styles.heroFeatures}`}>
          {heroFeatures.map(({ Icon, lines }) => (
            <li key={lines.join(' ')} className={styles.heroFeature}>
              <Icon className={styles.heroFeatureIcon} />
              <span>
                {lines[0]} <br />
                {lines[1]}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.assortment}>
        <div className={`container ${styles.assortmentGrid}`}>
          <div className={styles.assortmentIntro}>
            <h2 className={styles.title}>Наш асортимент</h2>
            <p className={styles.assortmentText}>Широкий вибір запчастин для вашої техніки</p>
            <Link href="/catalog" className={styles.button}>
              Переглянути каталог <ArrowIcon className={styles.arrow} />
            </Link>
          </div>

          {categories.map(({ Icon, title, className }) => (
            <Link key={title} href="/catalog" className={`${styles.category} ${className}`}>
              <Icon className={styles.categoryIcon} />
              <span>
                Запчастини <br />
                {title}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.why}>
        <div className={`container ${styles.whyGrid}`}>
          <div>
            <h2 className={styles.title}>Чому обирають АГРОТЕХСЕЙЛ ПЛЮС?</h2>
            <ul className={styles.reasons}>
              {reasons.map(({ Icon, title, description }) => (
                <li key={title} className={styles.reason}>
                  <Icon className={styles.reasonIcon} />
                  <div className={styles.reasonContent}>
                    <span className={styles.reasonTitle}>{title}</span>
                    {description && <span className={styles.reasonDescription}>{description}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.partsImage} role="img" aria-label="Запчастини: диски та фільтри" />
        </div>
      </section>

      <section className={styles.cta}>
        <div className={styles.ctaImage} role="img" aria-label="Комбайн у полі" />
        <div className={styles.ctaContent}>
          <h2 className={styles.ctaTitle}>
            <span>АГРОТЕХСЕЙЛ ПЛЮС</span> — <br />
            ваш надійний партнер <br />у світі запчастин!
          </h2>
          <Link href="/contacts" className={styles.button}>
            Зв’язатися з нами <ArrowIcon className={styles.arrow} />
          </Link>
        </div>
      </section>

      <FloatingCallbackButton />
    </>
  )
}
