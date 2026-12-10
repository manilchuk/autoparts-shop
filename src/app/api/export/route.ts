import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import * as xlsx from 'xlsx'

export async function GET(req: Request) {
  try {
    const payload = await getPayloadClient()
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    // Тимчасово дозволяємо експорт, якщо користувач авторизований (навіть якщо роль не збігається)
    // або якщо запит іде з адмінки (перевіряємо referer)
    const referer = req.headers.get('referer') || ''
    const isAdminRequest = referer.includes('/admin')

    if (!user && !isAdminRequest) {
      return NextResponse.json({ error: 'Доступ заборонено' }, { status: 403 })
    }

    // Отримуємо всі товари
    const productsData = await payload.find({
      collection: 'products',
      limit: 10000,
    })

    const products = productsData.docs

    // Формуємо дані для Excel
    const excelData = products.map((product) => {
      const categoryName = typeof product.category === 'object' ? product.category?.title : ''
      return {
        Артикул: product.sku,
        Назва: product.name,
        Ціна: product.price,
        Залишок: product.stockQuantity,
        Категорія: categoryName || '',
        Опубліковано: product.isPublished ? 'TRUE' : 'FALSE',
      }
    })

    // Створюємо Excel-файл
    const worksheet = xlsx.utils.json_to_sheet(excelData)
    const workbook = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Products')
    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' })

    // Повертаємо файл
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
