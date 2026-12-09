import { getPayloadClient } from '@/lib/payload'
import { notFound } from 'next/navigation'
import styles from './page.module.css'

export const dynamic = 'force-dynamic'

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()

  const { docs: products } = await payload.find({
    collection: 'products',
    where: {
      slug: {
        equals: slug,
      },
      isPublished: {
        equals: true,
      },
    },
    limit: 1,
  })

  const product = products[0]

  if (!product) {
    notFound()
  }

  const mainImage = product.images?.[0]?.image
  const imageUrl = typeof mainImage === 'object' && mainImage?.url ? mainImage.url : null

  return (
    <div className={`container ${styles.product}`}>
      <div className={styles.grid}>
        {/* Галерея зображень */}
        <div className={styles.gallery}>
          {imageUrl ? (
            <img src={imageUrl} alt={product.name} className={styles.mainImage} />
          ) : (
            <div className={styles.placeholder}>Немає фото</div>
          )}
        </div>

        {/* Інформація про товар */}
        <div className={styles.info}>
          <h1 className={styles.title}>{product.name}</h1>

          <div className={styles.priceWrapper}>
            <span className={styles.price}>{product.price} ₴</span>
            {product.oldPrice && <span className={styles.oldPrice}>{product.oldPrice} ₴</span>}
          </div>

          <p className={styles.stock}>
            {product.stockQuantity > 0 ? 'Є в наявності' : 'Немає в наявності'}
          </p>

          <button className={styles.addToCart} disabled={product.stockQuantity === 0}>
            Додати в кошик
          </button>

          {/* Характеристики */}
          {product.specifications && product.specifications.length > 0 && (
            <div className={styles.specs}>
              <h2>Характеристики</h2>
              <ul>
                {product.specifications.map((spec: any) => (
                  <li key={spec.id}>
                    <span>{spec.key}</span>
                    <span>{spec.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
