import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import { ProductCard } from '@/components/products/ProductCard'
import type { Metadata } from 'next'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'Каталог товарів',
  description:
    'Каталог запчастин та шин для сільгосптехніки та вантажівок. Широкий асортимент, доступні ціни.',
  openGraph: {
    title: 'Каталог товарів | АГРОТЕХСЕЙЛ ПЛЮС',
    description: 'Каталог запчастин та шин для сільгосптехніки та вантажівок.',
  },
}

export const dynamic = 'force-dynamic'

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>
}) {
  const params = await searchParams
  const searchQuery = params.search?.trim() || ''

  const payload = await getPayloadClient()

  // Якщо є пошуковий запит — шукаємо товари
  if (searchQuery) {
    const productsData = await payload.find({
      collection: 'products',
      where: {
        and: [
          { isPublished: { equals: true } },
          {
            or: [{ name: { contains: searchQuery } }, { sku: { contains: searchQuery } }],
          },
        ],
      },
      limit: 50,
      sort: '-createdAt',
    })

    return (
      <div className={`container ${styles.catalog}`}>
        <h1 className={styles.title}>Каталог товарів</h1>

        <form action="/catalog" method="get" className={styles.searchForm}>
          <input
            type="text"
            name="search"
            defaultValue={searchQuery}
            placeholder="Пошук за назвою або артикулом..."
            className={styles.searchInput}
          />
          <button type="submit" className={styles.searchBtn}>
            Знайти
          </button>
        </form>

        <p className={styles.searchInfo}>
          Результати пошуку за запитом: <strong>{searchQuery}</strong> (знайдено{' '}
          {productsData.docs.length})
        </p>

        {productsData.docs.length === 0 ? (
          <p className={styles.empty}>За вашим запитом нічого не знайдено.</p>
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

  // Якщо пошуку немає — показуємо категорії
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

      <form action="/catalog" method="get" className={styles.searchForm}>
        <input
          type="text"
          name="search"
          placeholder="Пошук за назвою або артикулом..."
          className={styles.searchInput}
        />
        <button type="submit" className={styles.searchBtn}>
          Знайти
        </button>
      </form>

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
