import Link from 'next/link'
import styles from './Pagination.module.css'

interface PaginationProps {
  currentPage: number
  totalPages: number
  basePath: string
  searchParams?: Record<string, string | undefined>
}

export function Pagination({
  currentPage,
  totalPages,
  basePath,
  searchParams = {},
}: PaginationProps) {
  if (totalPages <= 1) return null

  // Функція для формування URL з параметрами
  const buildUrl = (page: number) => {
    const params = new URLSearchParams()
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value && key !== 'page') {
        params.set(key, value)
      }
    })
    if (page > 1) {
      params.set('page', String(page))
    }
    const queryString = params.toString()
    return queryString ? `${basePath}?${queryString}` : basePath
  }

  // Генеруємо список сторінок для відображення
  const getPageNumbers = (): (number | '...')[] => {
    const pages: (number | '...')[] = []
    const maxVisible = 5 // скільки сторінок показувати навколо поточної

    if (totalPages <= maxVisible + 2) {
      // Якщо сторінок мало — показуємо всі
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Завжди показуємо першу
      pages.push(1)

      // Обчислюємо діапазон навколо поточної
      let start = Math.max(2, currentPage - 1)
      let end = Math.min(totalPages - 1, currentPage + 1)

      // Якщо поточна близько до початку
      if (currentPage <= 3) {
        start = 2
        end = 4
      }
      // Якщо поточна близько до кінця
      if (currentPage >= totalPages - 2) {
        start = totalPages - 3
        end = totalPages - 1
      }

      if (start > 2) {
        pages.push('...')
      }

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (end < totalPages - 1) {
        pages.push('...')
      }

      // Завжди показуємо останню
      pages.push(totalPages)
    }

    return pages
  }

  const pageNumbers = getPageNumbers()

  return (
    <nav className={styles.pagination} aria-label="Пагінація">
      {/* Попередня */}
      {currentPage > 1 ? (
        <Link href={buildUrl(currentPage - 1)} className={styles.pageLink}>
          &larr;
        </Link>
      ) : (
        <span className={`${styles.pageLink} ${styles.disabled}`}>&larr;</span>
      )}

      {/* Номери сторінок */}
      {pageNumbers.map((page, index) =>
        page === '...' ? (
          <span key={`ellipsis-${index}`} className={styles.ellipsis}>
            ...
          </span>
        ) : (
          <Link
            key={page}
            href={buildUrl(page)}
            className={`${styles.pageLink} ${page === currentPage ? styles.active : ''}`}
          >
            {page}
          </Link>
        ),
      )}

      {/* Наступна */}
      {currentPage < totalPages ? (
        <Link href={buildUrl(currentPage + 1)} className={styles.pageLink}>
          &rarr;
        </Link>
      ) : (
        <span className={`${styles.pageLink} ${styles.disabled}`}>&rarr;</span>
      )}
    </nav>
  )
}
