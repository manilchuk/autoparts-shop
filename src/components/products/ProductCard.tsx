import Link from 'next/link'
import type { Product } from '@/payload-types'
import styles from './ProductCard.module.css'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  // Спочатку беремо зображення з images (Media), потім з imageUrl
  const mainImage = product.images?.[0]?.image
  const imageFromMedia = typeof mainImage === 'object' && mainImage?.url ? mainImage.url : null
  const imageUrl = imageFromMedia || product.imageUrl || null
  const imageAlt = typeof mainImage === 'object' && mainImage?.alt ? mainImage.alt : product.name

  // Витягуємо назву бренду (якщо brand — об'єкт, беремо name; якщо число — не показуємо)
  const brandName =
    product.brand && typeof product.brand === 'object' && 'name' in product.brand
      ? product.brand.name
      : null

  return (
    <Link href={`/catalog/${product.slug}`} className={styles.card}>
      <div className={styles.imageWrapper}>
        {imageUrl ? (
          <img src={imageUrl} alt={imageAlt} className={styles.image} />
        ) : (
          <div className={styles.placeholder}>Немає фото</div>
        )}
      </div>

      <div className={styles.content}>
        {brandName && <span className={styles.brand}>{brandName}</span>}
        <h3 className={styles.title}>{product.name}</h3>

        <div className={styles.priceWrapper}>
          <span className={styles.price}>{product.price} ₴</span>
          {product.oldPrice && <span className={styles.oldPrice}>{product.oldPrice} ₴</span>}
        </div>
      </div>
    </Link>
  )
}
