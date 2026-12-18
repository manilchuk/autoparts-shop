import type { MetadataRoute } from 'next'
import { getPayloadClient } from '@/lib/payload'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'https://atsp.com.ua'
  const payload = await getPayloadClient()

  // Статичні сторінки
  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    {
      url: `${siteUrl}/catalog`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${siteUrl}/delivery`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${siteUrl}/contacts`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ]

  // Категорії
  const categoriesData = await payload.find({
    collection: 'categories',
    limit: 1000,
    depth: 0,
  })

  const categoryPages: MetadataRoute.Sitemap = categoriesData.docs.map((cat) => ({
    url: `${siteUrl}/catalog/${cat.slug}`,
    lastModified: new Date(cat.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  // Товари
  const productsData = await payload.find({
    collection: 'products',
    where: { isPublished: { equals: true } },
    limit: 5000,
    depth: 0,
  })

  const productPages: MetadataRoute.Sitemap = productsData.docs.map((product) => ({
    url: `${siteUrl}/catalog/${product.slug}`,
    lastModified: new Date(product.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.6,
  }))

  return [...staticPages, ...categoryPages, ...productPages]
}
