import { getPayloadClient } from '@/lib/payload'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ProductCard } from '@/components/products/ProductCard'
import { AddToCartButton } from '@/components/products/AddToCartButton'
import styles from './page.module.css'

export const dynamic = 'force-dynamic'

export default async function CatalogSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()

  // 1. Спочатку шукаємо категорію
  const categoryData = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  const category = categoryData.docs[0]

  if (category) {
    // Перевіряємо, чи є підкатегорії
    const subcategoriesData = await payload.find({
      collection: 'categories',
      where: { parent: { equals: category.id } },
      sort: 'title',
    })

    const subcategories = subcategoriesData.docs

    if (subcategories.length > 0) {
      // Показуємо підкатегорії
      return (
        <div className={`container ${styles.product}`}>
          <Link href="/catalog" className={styles.backLink}>
            &larr; Назад до каталогу
          </Link>
          <h1 className={styles.title}>{category.title}</h1>
          <p className={styles.subtitle}>Оберіть підкатегорію:</p>
          <div className={styles.subcategoriesGrid}>
            {subcategories.map((sub) => (
              <Link key={sub.id} href={`/catalog/${sub.slug}`} className={styles.subcategoryCard}>
                <h3>{sub.title}</h3>
              </Link>
            ))}
          </div>
        </div>
      )
    }

    // Якщо підкатегорій немає — показуємо товари цієї категорії
    const productsData = await payload.find({
      collection: 'products',
      where: {
        category: { equals: category.id },
        isPublished: { equals: true },
      },
      limit: 50,
    })

    return (
      <div className={`container ${styles.product}`}>
        <Link href="/catalog" className={styles.backLink}>
          &larr; Назад до каталогу
        </Link>
        <h1 className={styles.title}>{category.title}</h1>
        {productsData.docs.length === 0 ? (
          <p className={styles.empty}>У цій категорії поки що немає товарів.</p>
        ) : (
          <div className={styles.productsGrid}>
            {productsData.docs.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    )
  }

  // 2. Якщо категорію не знайдено — шукаємо товар
  const productsData = await payload.find({
    collection: 'products',
    where: {
      slug: { equals: slug },
      isPublished: { equals: true },
    },
    limit: 1,
  })

  const product = productsData.docs[0]

  if (!product) {
    notFound()
  }

  // Рендер сторінки товару (як було раніше)
  const mainImage = product.images?.[0]?.image
  const imageUrl = typeof mainImage === 'object' && mainImage?.url ? mainImage.url : null

  return (
    <div className={`container ${styles.product}`}>
      <Link href="/catalog" className={styles.backLink}>
        &larr; Назад до каталогу
      </Link>
      <div className={styles.grid}>
        <div className={styles.gallery}>
          {imageUrl ? (
            <img src={imageUrl} alt={product.name} className={styles.mainImage} />
          ) : (
            <div className={styles.placeholder}>Немає фото</div>
          )}
        </div>

        <div className={styles.info}>
          <h1 className={styles.title}>{product.name}</h1>

          <div className={styles.priceWrapper}>
            <span className={styles.price}>{product.price} ₴</span>
            {product.oldPrice && <span className={styles.oldPrice}>{product.oldPrice} ₴</span>}
          </div>

          <p className={styles.stock}>
            {product.stockQuantity > 0 ? 'Є в наявності' : 'Немає в наявності'}
          </p>

          <AddToCartButton product={product} />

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
