import { API_URL } from './seo'

export type ProductDto = {
  id: string
  name: string
  slug: string
  description: string
  price: string | number
  imageUrl: string | null
  specifications: unknown
  category?: { id: string; name: string; slug: string } | null
  updatedAt?: string
}

export type ServiceDto = {
  id: string
  name: string
  slug: string
  description: string
  price: string
  category: string
  icon: string | null
  duration: string | null
  warranty: boolean
  updatedAt?: string
}

async function fetchList<T>(path: string): Promise<T[]> {
  try {
    const response = await fetch(`${API_URL}${path}?limit=100`, { cache: 'no-store' })
    if (!response.ok) return []
    const json = (await response.json()) as { data?: T[] }
    return json.data ?? []
  } catch {
    return []
  }
}

export async function fetchProducts(): Promise<ProductDto[]> {
  return fetchList<ProductDto>('/products')
}

export async function fetchServices(): Promise<ServiceDto[]> {
  return fetchList<ServiceDto>('/services')
}

export async function fetchProductBySlug(slug: string): Promise<ProductDto | null> {
  const products = await fetchProducts()
  return products.find((product) => product.slug === slug) ?? null
}

export async function fetchServiceBySlug(slug: string): Promise<ServiceDto | null> {
  const services = await fetchServices()
  return services.find((service) => service.slug === slug) ?? null
}

/** Цена в рублях из Decimal-строки Prisma. */
export function formatPrice(value: string | number): string {
  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric)) return String(value)
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numeric)
}

/** Короткое описание для мета-тегов. */
export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`
}
