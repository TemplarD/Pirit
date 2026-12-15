import type { MetadataRoute } from 'next'
import { API_URL, SITE_URL } from '@/lib/seo'

type Product = { slug: string; updatedAt?: string }
type Service = { slug: string; updatedAt?: string }

async function fetchSlugs(path: string): Promise<Array<{ slug: string; updatedAt?: string }>> {
  try {
    const response = await fetch(`${API_URL}${path}?limit=100`, { next: { revalidate: 3600 } })
    if (!response.ok) return []
    const json = (await response.json()) as { data?: Array<{ slug: string; updatedAt?: string }> }
    return json.data ?? []
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/sales`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/repair`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/constructor`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/contacts`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const [products, services] = await Promise.all([
    fetchSlugs('/products'),
    fetchSlugs('/services'),
  ])

  const productRoutes: MetadataRoute.Sitemap = (products as Product[]).map((product) => ({
    url: `${SITE_URL}/sales/${product.slug}`,
    lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const serviceRoutes: MetadataRoute.Sitemap = (services as Service[]).map((service) => ({
    url: `${SITE_URL}/repair/${service.slug}`,
    lastModified: service.updatedAt ? new Date(service.updatedAt) : now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...staticRoutes, ...productRoutes, ...serviceRoutes]
}
