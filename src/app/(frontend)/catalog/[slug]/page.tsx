import { getPayloadClient } from '@/lib/payload'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ProductCard } from '@/components/products/ProductCard'
import { AddToCartButton } from '@/components/products/AddToCartButton'
import { Pagination } from '@/components/ui/Pagination'
import { TireFilter } from '@/components/products/TireFilter'
import type { Metadata } from 'next'
import styles from './page.module.css'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const payload = await getPayloadClient()

  const categoryData = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
  })

  if (categoryData.docs[0]) {
    const category = categoryData.docs[0]
    return {
      title: category.title,
      description: `Категорія ${category.title} — запчастини та шини для сільгосптехніки та вантажівок.`,
      alternates: {
        canonical: `/catalog/${slug}`,
      },
    }
  }

  const productsData = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug }, isPublished: { equals: true } },
    limit: 1,
    depth: 1,
  })

  const product = productsData.docs[0]

  if (!product) {
    return {
      title: 'Товар не знайдено',
    }
  }

  const mainImage = product.images?.[0]?.image
  const imageFromMedia = typeof mainImage === 'object' && mainImage?.url ? mainImage.url : null
  const imageUrl = imageFromMedia || product.imageUrl || '/images/OG-image.webp'

  const descriptionText = product.name
    ? `${product.name} — купити в АГРОТЕХСЕЙЛ ПЛЮС. Ціна ${product.price} ₴. Доставка по Україні.`
    : 'Запчастини та шини для сільгосптехніки та вантажівок.'

  return {
    title: product.name,
    description: descriptionText,
    alternates: {
      canonical: `/catalog/${slug}`,
    },
    openGraph: {
      title: product.name,
      description: descriptionText,
      url: `/catalog/${slug}`,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: descriptionText,
      images: [imageUrl],
    },
  }
}

const extractTextFromRichText = (richText: any): string => {
  if (!richText || !richText.root || !richText.root.children) {
    return ''
  }

  const extractFromNode = (node: any): string => {
    if (node.type === 'text') {
      return node.text || ''
    }
    if (node.children) {
      return node.children.map(extractFromNode).join('')
    }
    return ''
  }

  return richText.root.children
    .map((child: any) => {
      if (child.type === 'paragraph') {
        return extractFromNode(child)
      }
      return ''
    })
    .filter(Boolean)
    .join('\n\n')
}

export const dynamic = 'force-dynamic'

export default async function CatalogSlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{
    brand?: string
    inStock?: string
    minPrice?: string
    maxPrice?: string
    sort?: string
    page?: string
    width?: string
    height?: string
    diameter?: string
    season?: string
    axis?: string
  }>
}) {
  const { slug } = await params
  const sp = await searchParams

  const payload = await getPayloadClient()

  // 1. Спочатку шукаємо категорію
  const categoryData = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  })

  const category = categoryData.docs[0]

  if (category) {
    // Перевіряємо, чи є підкатегорії
    const subcategoriesData = await payload.find({
      collection: 'categories',
      where: { parent: { equals: category.id } },
      sort: 'title',
      depth: 2,
    })

    const subcategories = subcategoriesData.docs

    if (subcategories.length > 0) {
      return (
        <div className={`container ${styles.product}`}>
          <Link href="/catalog" className={styles.backLink}>
            &larr; Назад до каталогу
          </Link>
          <h1 className={styles.title}>{category.title}</h1>
          <p className={styles.subtitle}>Оберіть підкатегорію:</p>
          <div className={styles.subcategoriesGrid}>
            {subcategories.map((sub) => {
              const subImage =
                sub.image && typeof sub.image === 'object' && sub.image.url ? sub.image.url : null
              return (
                <Link key={sub.id} href={`/catalog/${sub.slug}`} className={styles.subcategoryCard}>
                  {subImage && (
                    <div className={styles.subcategoryImageWrapper}>
                      <img src={subImage} alt={sub.title} className={styles.subcategoryImage} />
                    </div>
                  )}
                  <h3>{sub.title}</h3>
                </Link>
              )
            })}
          </div>
        </div>
      )
    }

    const whereConditions: any[] = [
      { category: { equals: category.id } },
      { isPublished: { equals: true } },
    ]

    // Перевіряємо тип категорії
    const isTireCategory =
      category.slug === 'lehkovi-shyny' ||
      category.title === 'Легкові шини' ||
      category.slug === 'vantaghni-shyny' ||
      category.title === 'Вантажні шини' ||
      category.slug === 'silgospshyny' ||
      category.title === 'Сільгоспшини'

    const isIndustrialTireCategory =
      category.slug === 'industrialni-shyny' || category.title === 'Індустріальні шини'

    const isTruckTireCategory =
      category.slug === 'vantaghni-shyny' || category.title === 'Вантажні шини'

    const currentPage = Number(sp.page) || 1

    if (isTireCategory || isIndustrialTireCategory) {
      // Індивідуальний фільтр для шин
      if (sp.width) {
        whereConditions.push({ width: { equals: Number(sp.width) } })
      }
      if (sp.height) {
        whereConditions.push({ height: { equals: Number(sp.height) } })
      }
      if (sp.diameter) {
        whereConditions.push({ diameter: { equals: Number(sp.diameter) } })
      }
      if (isTireCategory && sp.season) {
        whereConditions.push({ season: { equals: sp.season } })
      }
      if (sp.brand) {
        const brandIds = sp.brand
          .split(',')
          .map((id) => Number(id))
          .filter((id) => !isNaN(id))
        if (brandIds.length > 0) {
          whereConditions.push({ brand: { in: brandIds } })
        }
      }
      if (isTruckTireCategory && sp.axis) {
        whereConditions.push({ axis: { equals: sp.axis } })
      }
    } else {
      // Загальний фільтр для інших категорій
      if (sp.brand) {
        const brandIds = sp.brand
          .split(',')
          .map((id) => Number(id))
          .filter((id) => !isNaN(id))
        if (brandIds.length > 0) {
          whereConditions.push({ brand: { in: brandIds } })
        }
      }

      if (sp.inStock === 'true') {
        whereConditions.push({ stockQuantity: { greater_than: 0 } })
      }

      if (sp.minPrice) {
        whereConditions.push({ price: { greater_than_equal: Number(sp.minPrice) } })
      }
      if (sp.maxPrice) {
        whereConditions.push({ price: { less_than_equal: Number(sp.maxPrice) } })
      }
    }

    let sort = '-createdAt'
    if (sp.sort === 'price_asc') sort = 'price'
    else if (sp.sort === 'price_desc') sort = '-price'
    else if (sp.sort === 'name_asc') sort = 'name'
    else if (sp.sort === 'name_desc') sort = '-name'

    const productsData = await payload.find({
      collection: 'products',
      where: { and: whereConditions },
      limit: 50,
      page: currentPage,
      sort,
    })

    const totalPages = productsData.totalPages || 1

    // Отримуємо всі товари категорії (для формування фільтрів)
    const allProducts = await payload.find({
      collection: 'products',
      where: { category: { equals: category.id }, isPublished: { equals: true } },
      limit: 25000,
      depth: 1,
    })

    // Унікальні бренди з товарів категорії
    const brandMap = new Map<number, { id: number; name: string }>()
    allProducts.docs.forEach((p: any) => {
      if (p.brand && typeof p.brand === 'object' && p.brand.id && p.brand.name) {
        brandMap.set(p.brand.id, { id: p.brand.id, name: p.brand.name })
      }
    })
    const brands = Array.from(brandMap.values()).sort((a, b) => a.name.localeCompare(b.name))

    // Для TireFilter — унікальні значення характеристик
    let widths: number[] = []
    let heights: number[] = []
    let diameters: number[] = []
    let seasons: string[] = []
    let axes: string[] = []

    if (isTireCategory || isIndustrialTireCategory) {
      widths = [
        ...new Set(allProducts.docs.map((p: any) => p.width).filter(Boolean) as number[]),
      ].sort((a, b) => a - b)
      heights = [
        ...new Set(allProducts.docs.map((p: any) => p.height).filter(Boolean) as number[]),
      ].sort((a, b) => a - b)
      diameters = [
        ...new Set(allProducts.docs.map((p: any) => p.diameter).filter(Boolean) as number[]),
      ].sort((a, b) => a - b)
      if (isTireCategory) {
        seasons = [
          ...new Set(allProducts.docs.map((p: any) => p.season).filter(Boolean) as string[]),
        ]
      }
      if (isTruckTireCategory) {
        axes = [
          ...new Set(allProducts.docs.map((p: any) => p.axis).filter(Boolean) as string[]),
        ].sort()
      }
    }

    const paginationParams = {
      brand: sp.brand,
      inStock: sp.inStock,
      minPrice: sp.minPrice,
      maxPrice: sp.maxPrice,
      sort: sp.sort,
      width: sp.width,
      height: sp.height,
      diameter: sp.diameter,
      season: sp.season,
      axis: sp.axis,
    }

    return (
      <div className={`container ${styles.product}`}>
        <Link href="/catalog" className={styles.backLink}>
          &larr; Назад до каталогу
        </Link>
        <h1 className={styles.title}>{category.title}</h1>

        {isTireCategory || isIndustrialTireCategory ? (
          <TireFilter
            widths={widths}
            heights={heights}
            diameters={diameters}
            seasons={seasons}
            brands={brands}
            axes={axes}
            selected={{
              width: sp.width,
              height: sp.height,
              diameter: sp.diameter,
              season: sp.season,
              brand: sp.brand,
              axis: sp.axis,
              sort: sp.sort,
            }}
            basePath={`/catalog/${category.slug}`}
            hideSeason={isIndustrialTireCategory}
            showAxis={isTruckTireCategory}
          />
        ) : (
          <div className={styles.filtersAndProducts}>
            <aside className={styles.filters}>
              <h3>Фільтри</h3>

              <form method="get" action={`/catalog/${category.slug}`}>
                <div className={styles.filterGroup}>
                  <h4>Бренд</h4>
                  {brands.map((brand) => (
                    <label key={brand.id} className={styles.filterCheckbox}>
                      <input
                        type="checkbox"
                        name="brand"
                        value={brand.id}
                        defaultChecked={sp.brand?.split(',').includes(String(brand.id))}
                      />
                      <span>{brand.name}</span>
                    </label>
                  ))}
                </div>

                <div className={styles.filterGroup}>
                  <h4>Наявність</h4>
                  <label className={styles.filterCheckbox}>
                    <input
                      type="checkbox"
                      name="inStock"
                      value="true"
                      defaultChecked={sp.inStock === 'true'}
                    />
                    <span>Тільки в наявності</span>
                  </label>
                </div>

                <div className={styles.filterGroup}>
                  <h4>Ціна, ₴</h4>
                  <div className={styles.priceInputs}>
                    <input
                      type="number"
                      name="minPrice"
                      placeholder="Від"
                      defaultValue={sp.minPrice}
                    />
                    <input
                      type="number"
                      name="maxPrice"
                      placeholder="До"
                      defaultValue={sp.maxPrice}
                    />
                  </div>
                </div>

                <div className={styles.filterGroup}>
                  <h4>Сортування</h4>
                  <select name="sort" defaultValue={sp.sort || ''}>
                    <option value="">За замовчуванням</option>
                    <option value="price_asc">Ціна: за зростанням</option>
                    <option value="price_desc">Ціна: за спаданням</option>
                    <option value="name_asc">Назва: А-Я</option>
                    <option value="name_desc">Назва: Я-А</option>
                  </select>
                </div>

                <button type="submit" className={styles.filterApplyBtn}>
                  Застосувати
                </button>
                <Link href={`/catalog/${category.slug}`} className={styles.filterResetBtn}>
                  Скинути
                </Link>
              </form>
            </aside>

            <div className={styles.productsList}>
              {productsData.docs.length === 0 ? (
                <p className={styles.empty}>У цій категорії поки що немає товарів.</p>
              ) : (
                <>
                  <div className={styles.productsGrid}>
                    {productsData.docs.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    basePath={`/catalog/${category.slug}`}
                    searchParams={paginationParams}
                  />
                </>
              )}
            </div>
          </div>
        )}

        {(isTireCategory || isIndustrialTireCategory) && (
          <div className={styles.productsList}>
            {productsData.docs.length === 0 ? (
              <p className={styles.empty}>У цій категорії поки що немає товарів.</p>
            ) : (
              <>
                <div className={styles.productsGrid}>
                  {productsData.docs.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  basePath={`/catalog/${category.slug}`}
                  searchParams={paginationParams}
                />
              </>
            )}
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
    depth: 2,
  })

  const product = productsData.docs[0]

  if (!product) {
    notFound()
  }

  const mainImage = product.images?.[0]?.image
  const imageFromMedia = typeof mainImage === 'object' && mainImage?.url ? mainImage.url : null
  const imageUrl = imageFromMedia || product.imageUrl || null

  const descriptionText =
    typeof product.description === 'string'
      ? product.description
      : extractTextFromRichText(product.description)

  const brandName =
    product.brand && typeof product.brand === 'object' && 'name' in product.brand
      ? product.brand.name
      : null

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
          {brandName && <span className={styles.brand}>{brandName}</span>}
          <h1 className={styles.title}>{product.name}</h1>

          {product.sku && (
            <p className={styles.sku}>
              Артикул: <strong>{product.sku}</strong>
            </p>
          )}

          <div className={styles.priceWrapper}>
            <span className={styles.price}>{product.price} ₴</span>
            {product.oldPrice && <span className={styles.oldPrice}>{product.oldPrice} ₴</span>}
          </div>

          <p className={styles.stock}>
            {product.stockQuantity > 0 ? 'Є в наявності' : 'Немає в наявності'}
          </p>

          <AddToCartButton product={product} />

          {descriptionText && (
            <div className={styles.description}>
              <h2>Опис</h2>
              <p>{descriptionText}</p>
            </div>
          )}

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
