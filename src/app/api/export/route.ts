import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import * as xlsx from 'xlsx'

// Функція для побудови повного шляху категорії
const buildCategoryPath = async (payload: any, categoryId: number): Promise<string> => {
  const parts: string[] = []
  let currentId = categoryId

  while (currentId) {
    const category = await payload.findByID({
      collection: 'categories',
      id: currentId,
      depth: 0,
    })

    if (!category) break

    parts.unshift(category.title)

    if (category.parent) {
      currentId = typeof category.parent === 'object' ? category.parent.id : category.parent
    } else {
      break
    }
  }

  return parts.join(' / ')
}

export async function GET(req: Request) {
  try {
    const payload = await getPayloadClient()
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    const referer = req.headers.get('referer') || ''
    const isAdminRequest = referer.includes('/admin')

    if (!user && !isAdminRequest) {
      return NextResponse.json({ error: 'Доступ заборонено' }, { status: 403 })
    }

    const productsData = await payload.find({
      collection: 'products',
      limit: 10000,
      depth: 2,
    })

    const products = productsData.docs

    const excelData = await Promise.all(
      products.map(async (product) => {
        const categoryId =
          typeof product.category === 'object' ? product.category?.id : product.category
        const categoryPath = categoryId ? await buildCategoryPath(payload, categoryId) : ''

        const brandName =
          typeof product.brand === 'object' && product.brand?.name ? product.brand.name : ''

        const specsString = (product.specifications || [])
          .map((spec: any) => `${spec.key}: ${spec.value}`)
          .join('; ')

        const mainImage = product.images?.[0]?.image
        const imageFromMedia =
          typeof mainImage === 'object' && mainImage?.url ? mainImage.url : null
        const imageUrl = imageFromMedia || product.imageUrl || ''

        // Опис — тепер textarea (string)
        const descriptionText = typeof product.description === 'string' ? product.description : ''

        return {
          Артикул: product.sku,
          Назва: product.name,
          Ціна: product.price,
          Залишок: product.stockQuantity,
          Категорія: categoryPath,
          Бренд: brandName,
          Опубліковано: product.isPublished ? 'TRUE' : 'FALSE',
          Опис: descriptionText,
          Фото: imageUrl,
          Характеристики: specsString,
        }
      }),
    )

    const worksheet = xlsx.utils.json_to_sheet(excelData)
    const workbook = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Products')
    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' })

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="products_export.xlsx"',
      },
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Помилка експорту' }, { status: 500 })
  }
}
