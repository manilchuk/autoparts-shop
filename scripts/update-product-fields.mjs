import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config.ts'

const updateProductFields = async () => {
  console.log('Запуск оновлення полів товарів...')

  const payload = await getPayload({ config })

  let updated = 0
  let skipped = 0
  let errors = 0

  let page = 1
  const limit = 500
  let hasMore = true

  while (hasMore) {
    const productsData = await payload.find({
      collection: 'products',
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
        // Пропускаємо товари, які вже оновлені (мають width, height, diameter, season)
        if (product.width && product.height && product.diameter && product.season) {
          skipped++
          continue
        }

        const specs = product.specifications || []

        if (specs.length === 0) {
          skipped++
          continue
        }

        const specMap = {}
        specs.forEach((spec) => {
          specMap[spec.key.toLowerCase()] = spec.value
        })

        const updateData = {}

        // Ширина профілю (з обробкою коми)
        if (specMap['ширина профілю']) {
          const widthValue = specMap['ширина профілю'].replace(',', '.').replace(/[^0-9.]/g, '')
          if (widthValue) updateData.width = Number(widthValue)
        }

        // Висота профілю (з обробкою коми)
        if (specMap['висота профілю']) {
          const heightValue = specMap['висота профілю'].replace(',', '.').replace(/[^0-9.]/g, '')
          if (heightValue) updateData.height = Number(heightValue)
        }

        // Діаметр (з обробкою коми)
        if (specMap['діаметр']) {
          const diameterValue = specMap['діаметр'].replace(',', '.').replace(/[^0-9.]/g, '')
          if (diameterValue) updateData.diameter = Number(diameterValue)
        }

        // Сезон
        if (specMap['сезон']) {
          const seasonValue = specMap['сезон'].toLowerCase()
          if (seasonValue.includes('літ')) updateData.season = 'літня'
          else if (seasonValue.includes('зим')) updateData.season = 'зимова'
          else if (seasonValue.includes('всесезон')) updateData.season = 'всесезонна'
        }

        if (Object.keys(updateData).length > 0) {
          // Повторна спроба при помилці
          let retries = 3
          let success = false
          while (retries > 0 && !success) {
            try {
              await payload.update({
                collection: 'products',
                id: product.id,
                data: updateData,
              })
              success = true
            } catch (err) {
              retries--
              if (retries === 0) throw err
              console.log(`Повторна спроба для ID ${product.id} (залишилось ${retries})`)
              await new Promise((resolve) => setTimeout(resolve, 1000))
            }
          }

          updated++
          if (updated % 100 === 0) {
            console.log(`Оновлено: ${updated}`)
          }
        } else {
          skipped++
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

updateProductFields()
