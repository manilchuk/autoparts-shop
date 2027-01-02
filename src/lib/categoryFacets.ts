import { unstable_cache } from 'next/cache'
import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import { getPayloadClient } from '@/lib/payload'

type FacetRow = {
  widths: unknown[] | null
  heights: unknown[] | null
  diameters: unknown[] | null
  seasons: (string | null)[] | null
  axes: (string | null)[] | null
}

const toNumbers = (values: unknown[] | null | undefined): number[] =>
  (values ?? [])
    .map(Number)
    .filter(Boolean)
    .sort((a, b) => a - b)

const toStrings = (values: (string | null)[] | null | undefined): string[] =>
  (values ?? []).filter((v): v is string => Boolean(v)).sort((a, b) => a.localeCompare(b, 'uk'))

/**
 * Значення для фільтрів категорії: лише унікальні, без завантаження самих товарів.
 * Результат кешується на 5 хвилин.
 */
export const getCategoryFacets = unstable_cache(
  async (categoryId: number) => {
    const payload = await getPayloadClient()
    const { drizzle } = payload.db as unknown as PostgresAdapter

    const [facetsResult, brandsResult] = await Promise.all([
      drizzle.execute(sql`
        SELECT
          array_agg(DISTINCT width::float8) AS widths,
          array_agg(DISTINCT height::float8) AS heights,
          array_agg(DISTINCT diameter::float8) AS diameters,
          array_agg(DISTINCT season::text) AS seasons,
          array_agg(DISTINCT axis) AS axes
        FROM products
        WHERE category_id = ${categoryId} AND is_published = true
      `),
      drizzle.execute(sql`
        SELECT id, name FROM brands
        WHERE id IN (
          SELECT brand_id FROM products
          WHERE category_id = ${categoryId} AND is_published = true
        )
      `),
    ])

    const row = facetsResult.rows[0] as FacetRow | undefined

    return {
      widths: toNumbers(row?.widths),
      heights: toNumbers(row?.heights),
      diameters: toNumbers(row?.diameters),
      seasons: toStrings(row?.seasons),
      axes: toStrings(row?.axes),
      brands: (brandsResult.rows as { id: number; name: string }[])
        .map((b) => ({ id: Number(b.id), name: String(b.name) }))
        .sort((a, b) => a.name.localeCompare(b.name, 'uk')),
    }
  },
  ['category-facets'],
  { revalidate: 300 },
)
