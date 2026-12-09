import Link from 'next/link'
import type { Product } from '@/payload-types'
import styles from './ProductCard.module.css'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  // Отримуємо URL головного зображення (першого в масиві)
  const mainImage = product.images?.[0]?.image
  const imageUrl = typeof mainImage === 'object' && mainImage?.url ? mainImage.url : null
  const imageAlt = typeof mainImage === 'object' && mainImage?.alt ? mainImage.alt : product.name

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
        <h3 className={styles.title}>{product.name}</h3>

        <div className={styles.priceWrapper}>
          <span className={styles.price}>{product.price} ₴</span>
          {product.oldPrice && <span className={styles.oldPrice}>{product.oldPrice} ₴</span>}
        </div>
      </div>
    </Link>
  )
}
