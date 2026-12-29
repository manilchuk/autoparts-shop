import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config.ts'

const updateAxisField = async () => {
  console.log('Запуск оновлення поля axis для категорії "Вантажні шини"...')

  const payload = await getPayload({ config })

  // Знаходимо категорію "Вантажні шини"
  const categoryData = await payload.find({
    collection: 'categories',
    where: {
      or: [{ slug: { equals: 'vantaghni-shyny' } }, { title: { equals: 'Вантажні шини' } }],
    },
    limit: 1,
  })

  const category = categoryData.docs[0]

  if (!category) {
    console.error('Категорія "Вантажні шини" не знайдена')
    process.exit(1)
  }

  console.log(`Знайдено категорію: ${category.title} (ID: ${category.id})`)

  let updated = 0
  let skipped = 0
  let errors = 0

  let page = 1
  const limit = 500
  let hasMore = true

  while (hasMore) {
    const productsData = await payload.find({
      collection: 'products',
      where: { category: { equals: category.id } },
      limit,
      page,
      depth: 0,
    })

    const products = productsData.docs

    if (products.length === 0) {
      hasMore = false
      break
    }

    for (const product of products) {
      try {
        // Пропускаємо товари, які вже мають axis
        if (product.axis) {
          skipped++
          continue
        }

        const specs = product.specifications || []

        if (specs.length === 0) {
          skipped++
          continue
        }

        // Шукаємо характеристику "Вісь"
        const axisSpec = specs.find((spec) => spec.key.toLowerCase() === 'вісь')

        if (!axisSpec) {
          skipped++
          continue
        }

        // Оновлюємо товар
        await payload.update({
          collection: 'products',
          id: product.id,
          data: {
            axis: axisSpec.value,
          },
        })

        updated++
        if (updated % 100 === 0) {
          console.log(`Оновлено: ${updated}`)
        }
      } catch (err) {
        console.error(`Помилка для товару ID ${product.id}:`, err.message)
        errors++
      }
    }

    hasMore = productsData.hasNextPage
    page++
    console.log(`Сторінка ${page - 1} оброблена. Всього оновлено: ${updated}`)
  }

  console.log(`\nГотово! Оновлено: ${updated}, Пропущено: ${skipped}, Помилок: ${errors}`)
  process.exit(0)
}

updateAxisField()
