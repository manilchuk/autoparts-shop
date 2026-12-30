import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { productIds } = body

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return NextResponse.json({ products: [] })
    }

    const payload = await getPayloadClient()

    const productsData = await payload.find({
      collection: 'products',
      where: {
        id: { in: productIds },
      },
      limit: 100,
      depth: 1,
    })

    const products = productsData.docs

    // Повертаємо актуальні дані (тільки ті, що існують і опубліковані)
    const validated = products
      .filter((p) => p.isPublished)
      .map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        oldPrice: p.oldPrice,
        stockQuantity: p.stockQuantity,
        imageUrl: p.imageUrl,
        images: p.images,
      }))

    return NextResponse.json({ products: validated })
  } catch (error) {
    console.error('Cart validate error:', error)
    return NextResponse.json({ error: 'Помилка перевірки кошика' }, { status: 500 })
  }
}
