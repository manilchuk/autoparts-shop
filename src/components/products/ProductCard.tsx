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

  // Витягуємо назву бренду
  const brandName =
    product.brand && typeof product.brand === 'object' && 'name' in product.brand
      ? product.brand.name
      : null

  // Витягуємо країну та рік з specifications
  const specs = product.specifications || []
  const countrySpec = specs.find(
    (s) => s.key.toLowerCase().includes('країна') || s.key.toLowerCase().includes('country'),
  )
  const yearSpec = specs.find(
    (s) => s.key.toLowerCase().includes('рік') || s.key.toLowerCase().includes('year'),
  )

  const country = countrySpec?.value || null
  const year = yearSpec?.value || null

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

        {(country || year) && (
          <div className={styles.meta}>
            {country && <span className={styles.country}>{country}</span>}
            {year && <span className={styles.year}>{year}</span>}
          </div>
        )}

        <div className={styles.priceWrapper}>
          <span className={styles.price}>{product.price} ₴</span>
          {product.oldPrice && <span className={styles.oldPrice}>{product.oldPrice} ₴</span>}
        </div>
      </div>
    </Link>
  )
}
