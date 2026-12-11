import 'dotenv/config' // Додано для завантаження .env
import { getPayload } from 'payload'
import config from './src/payload.config.ts'
import fs from 'fs'

const importCategories = async () => {
  console.log('Запуск імпорту категорій...')

  const payload = await getPayload({ config })

  const data = JSON.parse(fs.readFileSync('./categories-import.json', 'utf-8'))

  let created = 0
  let skipped = 0

  for (const category of data) {
    try {
      // Перевіряємо, чи вже існує категорія з таким slug
      const existing = await payload.find({
        collection: 'categories',
        where: { slug: { equals: category.slug } },
        limit: 1,
      })

      if (existing.docs.length > 0) {
        console.log(`Пропущено (вже існує): ${category.title}`)
        skipped++
        continue
      }

      await payload.create({
        collection: 'categories',
        data: {
          title: category.title,
          slug: category.slug,
        },
        draft: false,
      })

      console.log(`Створено: ${category.title}`)
      created++
    } catch (error) {
      console.error(`Помилка для "${category.title}":`, error.message)
    }
  }

  console.log(`\nГотово! Створено: ${created}, Пропущено: ${skipped}`)
  process.exit(0)
}

importCategories()
