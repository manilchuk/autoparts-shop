import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'
import * as xlsx from 'xlsx'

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

    for (const row of data) {
      try {
        const sku = String(row['Артикул'] || row['sku'] || '').trim()
        const name = String(row['Назва'] || row['name'] || '').trim()
        const price = Number(row['Ціна'] || row['price'] || 0)
        const categoryName = String(row['Категорія'] || row['category'] || '').trim()

        // Перевірка обов'язкових полів
        if (!sku || !name) {
          errors.push(`Рядок з SKU "${sku || 'невідомий'}" пропущено: відсутня назва або артикул.`)
          continue
        }

        if (!categoryName) {
          errors.push(`Рядок з SKU "${sku}" пропущено: не вказана категорія.`)
          continue
        }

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

        // Генеруємо slug: SKU + перші 3-4 слова назви (з транслітерацією)
        const nameWords = transliterate(name.toLowerCase())
          .replace(/[^a-z0-9\s]/gi, '') // Видаляємо спецсимволи, залишаємо латиницю, цифри, пробіли
          .trim()
          .split(/\s+/) // Розбиваємо на слова
          .slice(0, 4) // Беремо перші 4 слова
          .join('-') // З'єднуємо дефісами

        const slug = `${sku.toLowerCase()}-${nameWords}`
          .replace(/-+/g, '-') // Замінюємо кілька дефісів на один
          .replace(/^-|-$/g, '') // Видаляємо дефіси на початку та в кінці

        // Шукаємо категорію за точним збігом
        const existingCategory = await payload.find({
          collection: 'categories',
          where: { title: { equals: categoryName } },
          limit: 1,
        })

        if (existingCategory.docs.length === 0) {
          errors.push(
            `Рядок з SKU "${sku}" пропущено: категорія "${categoryName}" не знайдена в базі.`,
          )
          continue
        }

        const categoryId = existingCategory.docs[0].id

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
        }

        if (existing.docs.length > 0) {
          // Оновлюємо існуючий (slug не змінюємо, щоб не ламати посилання)
          await payload.update({
            collection: 'products',
            id: existing.docs[0].id,
            data: productData,
          })
          updatedCount++
        } else {
          // Створюємо новий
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
