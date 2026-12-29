import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import * as xlsx from 'xlsx'

// Функція транслітерації українських літер
const transliterate = (text: string) => {
  const map: Record<string, string> = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'h',
    ґ: 'g',
    д: 'd',
    е: 'e',
    є: 'ye',
    ж: 'zh',
    з: 'z',
    и: 'y',
    і: 'i',
    ї: 'yi',
    й: 'y',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    х: 'kh',
    ц: 'ts',
    ч: 'ch',
    ш: 'sh',
    щ: 'shch',
    ь: '',
    ю: 'yu',
    я: 'ya',
  }
  return text
    .split('')
    .map((char) => map[char] || char)
    .join('')
}

// Функція генерації slug з назви
const generateSlug = (title: string) => {
  return transliterate(title.toLowerCase())
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function POST(req: Request) {
  try {
    const payload = await getPayloadClient()
    const headersList = await headers()
    const { user } = await payload.auth({ headers: headersList })

    if (user?.role !== 'admin' && user?.role !== 'manager') {
      return NextResponse.json({ error: 'Доступ заборонено' }, { status: 403 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'Файл не знайдено' }, { status: 400 })
    }

    const buffer = await file.arrayBuffer()
    const workbook = xlsx.read(buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const data = xlsx.utils.sheet_to_json(worksheet) as any[]

    let createdCount = 0
    let updatedCount = 0
    const errors: string[] = []

    // Функція для отримання або створення категорії за шляхом
    const getOrCreateCategory = async (categoryPath: string): Promise<any> => {
      const parts = categoryPath
        .split('/')
        .map((p) => p.trim())
        .filter(Boolean)
      if (parts.length === 0) throw new Error('Порожній шлях категорії')

      let parentId: any = undefined
      let currentCategory: any = null

      for (const part of parts) {
        const where: any = { title: { equals: part } }
        if (parentId) {
          where.parent = { equals: parentId }
        } else {
          where.parent = { exists: false }
        }

        const existing = await payload.find({
          collection: 'categories',
          where,
          limit: 1,
        })

        if (existing.docs.length > 0) {
          currentCategory = existing.docs[0]
          parentId = currentCategory.id
        } else {
          const slug = generateSlug(part)
          const newCategory = await payload.create({
            collection: 'categories',
            data: {
              title: part,
              slug,
              ...(parentId ? { parent: parentId } : {}),
            },
            draft: false,
          })
          currentCategory = newCategory
          parentId = newCategory.id
        }
      }

      return currentCategory
    }

    // Функція для отримання або створення бренду
    const getOrCreateBrand = async (brandName: string): Promise<any> => {
      if (!brandName) return null

      const existing = await payload.find({
        collection: 'brands',
        where: { name: { equals: brandName } },
        limit: 1,
      })

      if (existing.docs.length > 0) {
        return existing.docs[0].id
      }

      const slug = generateSlug(brandName)
      const newBrand = await payload.create({
        collection: 'brands',
        data: {
          name: brandName,
          slug,
        },
        draft: false,
      })
      return newBrand.id
    }

    // Функція для парсингу характеристик
    const parseSpecifications = (specString: string): Array<{ key: string; value: string }> => {
      if (!specString) return []
      return specString
        .split(';')
        .map((pair) => pair.trim())
        .filter(Boolean)
        .map((pair) => {
          const [key, ...rest] = pair.split(':').map((s) => s.trim())
          const value = rest.join(':').trim()
          return key && value ? { key, value } : null
        })
        .filter(Boolean) as Array<{ key: string; value: string }>
    }

    for (const row of data) {
      try {
        const sku = String(row['Артикул'] || row['sku'] || '').trim()
        const name = String(row['Назва'] || row['name'] || '').trim()
        const price = Number(row['Ціна'] || row['price'] || 0)
        const categoryPath = String(row['Категорія'] || row['category'] || '').trim()
        const brandName = String(row['Бренд'] || row['brand'] || '').trim()
        const description = String(row['Опис'] || row['description'] || '').trim()
        const imageUrl = String(row['Фото'] || row['imageUrl'] || '').trim()
        const specsString = String(row['Характеристики'] || row['specifications'] || '').trim()

        if (!sku || !name) {
          errors.push(`Рядок з SKU "${sku || 'невідомий'}" пропущено: відсутня назва або артикул.`)
          continue
        }

        if (!categoryPath) {
          errors.push(`Рядок з SKU "${sku}" пропущено: не вказана категорія.`)
          continue
        }

        // Генеруємо slug для товару
        const nameWords = transliterate(name.toLowerCase())
          .replace(/[^a-z0-9\s]/gi, '')
          .trim()
          .split(/\s+/)
          .slice(0, 4)
          .join('-')

        const slug = `${sku.toLowerCase()}-${nameWords}`.replace(/-+/g, '-').replace(/^-|-$/g, '')

        // Отримуємо або створюємо категорію
        let categoryId: any
        try {
          const category = await getOrCreateCategory(categoryPath)
          categoryId = category.id
        } catch (err: any) {
          errors.push(
            `Рядок з SKU "${sku}" пропущено: помилка категорії "${categoryPath}": ${err.message}`,
          )
          continue
        }

        // Отримуємо або створюємо бренд
        let brandId: any = null
        if (brandName) {
          brandId = await getOrCreateBrand(brandName)
        }

        // Парсимо характеристики
        const specifications = parseSpecifications(specsString)

        // Шукаємо існуючий товар за SKU
        const existing = await payload.find({
          collection: 'products',
          where: { sku: { equals: sku } },
          limit: 1,
        })

        const productData: any = {
          name,
          sku,
          price,
          stockQuantity: Number(row['Залишок'] || row['stock'] || 0),
          category: categoryId,
          isPublished: true,
          meta: {
            title: name,
            description: description
              ? description.slice(0, 160)
              : `${name} — купити в АГРОТЕХСЕЙЛ ПЛЮС. Ціна ${price} ₴. Доставка по Україні.`,
          },
        }

        if (brandId) productData.brand = brandId
        if (description) productData.description = description
        if (imageUrl) productData.imageUrl = imageUrl
        if (specifications.length > 0) productData.specifications = specifications

        // Мапимо характеристики на окремі поля для фільтрації
        const specMap: Record<string, string> = {}
        specifications.forEach((spec) => {
          specMap[spec.key.toLowerCase()] = spec.value
        })

        if (specMap['ширина профілю']) {
          const widthValue = specMap['ширина профілю'].replace(',', '.').replace(/[^0-9.]/g, '')
          if (widthValue) {
            productData.width = Number(widthValue)
          }
        }
        if (specMap['висота профілю']) {
          const heightValue = specMap['висота профілю'].replace(',', '.').replace(/[^0-9.]/g, '')
          if (heightValue) {
            productData.height = Number(heightValue)
          }
        }
        if (specMap['діаметр']) {
          const diameterValue = specMap['діаметр'].replace(',', '.').replace(/[^0-9.]/g, '')
          if (diameterValue) {
            productData.diameter = Number(diameterValue)
          }
        }
        if (specMap['сезон']) {
          const seasonValue = specMap['сезон'].toLowerCase()
          if (seasonValue.includes('літ')) productData.season = 'літня'
          else if (seasonValue.includes('зим')) productData.season = 'зимова'
          else if (seasonValue.includes('всесезон')) productData.season = 'всесезонна'
        }
        if (specMap['вісь']) {
          productData.axis = specMap['вісь']
        }

        if (existing.docs.length > 0) {
          await payload.update({
            collection: 'products',
            id: existing.docs[0].id,
            data: productData,
          })
          updatedCount++
        } else {
          await payload.create({
            collection: 'products',
            data: {
              ...productData,
              slug,
            },
            draft: false,
          })
          createdCount++
        }
      } catch (err: any) {
        errors.push(`Помилка для SKU "${row['Артикул'] || '?'}": ${err.message}`)
      }
    }

    return NextResponse.json({
      success: true,
      created: createdCount,
      updated: updatedCount,
      errors: errors.length > 0 ? errors : null,
    })
  } catch (error) {
    console.error('Import error:', error)
    return NextResponse.json({ error: 'Помилка обробки файлу' }, { status: 500 })
  }
}
