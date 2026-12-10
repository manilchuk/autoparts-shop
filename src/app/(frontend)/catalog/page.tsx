import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import styles from './page.module.css'

export const dynamic = 'force-dynamic'

export default async function CatalogPage() {
  const payload = await getPayloadClient()

  // Отримуємо всі категорії верхнього рівня (без батьківської)
  const categoriesData = await payload.find({
    collection: 'categories',
    where: {
      parent: { exists: false },
    },
    limit: 100,
    sort: 'title',
  })

  const categories = categoriesData.docs

  return (
    <div className={`container ${styles.catalog}`}>
      <h1 className={styles.title}>Каталог товарів</h1>

      {categories.length === 0 ? (
        <p className={styles.empty}>Категорії поки що відсутні.</p>
      ) : (
        <div className={styles.grid}>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/catalog/${category.slug}`}
              className={styles.categoryCard}
            >
              <div className={styles.categoryImageWrapper}>
                {category.image && typeof category.image === 'object' && category.image.url ? (
                  <img
                    src={category.image.url}
                    alt={category.title}
                    className={styles.categoryImage}
                  />
                ) : (
                  <div className={styles.categoryPlaceholder}>📁</div>
                )}
              </div>
              <h3 className={styles.categoryTitle}>{category.title}</h3>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
