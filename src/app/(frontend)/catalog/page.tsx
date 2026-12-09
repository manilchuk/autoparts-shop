import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import { ProductCard } from '@/components/products/ProductCard'
import styles from './page.module.css'

export const dynamic = 'force-dynamic'

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const params = await searchParams
  const currentPage = Number(params.page) || 1
  const limit = 12

  const payload = await getPayloadClient()

  const productsData = await payload.find({
    collection: 'products',
    where: {
      isPublished: {
        equals: true,
      },
    },
    limit,
    page: currentPage,
    sort: '-createdAt',
  })

  const { docs: products, totalPages } = productsData

  return (
    <div className={`container ${styles.catalog}`}>
      <h1 className={styles.title}>Каталог товарів</h1>

      {products.length === 0 ? (
        <p className={styles.empty}>Товари поки що відсутні.</p>
      ) : (
        <>
          <div className={styles.grid}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Пагінація */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              {currentPage > 1 && (
                <Link href={`/catalog?page=${currentPage - 1}`} className={styles.pageLink}>
                  &larr; Попередня
                </Link>
              )}

              <span className={styles.pageInfo}>
                Сторінка {currentPage} з {totalPages}
              </span>

              {currentPage < totalPages && (
                <Link href={`/catalog?page=${currentPage + 1}`} className={styles.pageLink}>
                  Наступна &rarr;
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
