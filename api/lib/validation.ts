import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

/** Ошибка 400 из сообщений zod без утечки внутренних деталей. */
export function validationError(error: z.ZodError): NextResponse {
  const issues = error.issues.slice(0, 10).map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }))
  return NextResponse.json({ error: 'Некорректные данные', issues }, { status: 400 })
}

export type Parsed<T> = { ok: true; data: T } | { ok: false; response: NextResponse }

/** Читает тело запроса и валидирует его схемой. */
export async function readJson<T>(request: NextRequest, schema: z.ZodType<T>): Promise<Parsed<T>> {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Ожидался JSON' }, { status: 400 }),
    }
  }

  const parsed = schema.safeParse(raw)
  if (!parsed.success) return { ok: false, response: validationError(parsed.error) }
  return { ok: true, data: parsed.data }
}

/** Валидирует query-параметры (строки) схемой с coercion. */
export function readQuery<T>(request: NextRequest, schema: z.ZodType<T>): Parsed<T> {
  const params = Object.fromEntries(new URL(request.url).searchParams.entries())
  const parsed = schema.safeParse(params)
  if (!parsed.success) return { ok: false, response: validationError(parsed.error) }
  return { ok: true, data: parsed.data }
}

const slug = z
  .string()
  .min(2, 'Минимум 2 символа')
  .max(120, 'Максимум 120 символов')
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Только латиница, цифры и дефис')

const priceNumber = z.coerce.number().min(0, 'Цена не может быть отрицательной').max(100_000_000)
const priceText = z.string().trim().min(1, 'Укажите цену').max(50)
const id = z.string().trim().min(1).max(64)
const url = z.string().trim().max(500)

export const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug,
  description: z.string().trim().max(20_000).optional().default(''),
  price: priceNumber,
  categoryId: id.nullish(),
  imageUrl: url.nullish(),
  specifications: z.any().optional(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
  displayOnSite: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(10_000).optional(),
})
export const productUpdateSchema = productCreateSchema.partial()

export const serviceCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug,
  description: z.string().trim().max(20_000).optional().default(''),
  price: priceText,
  category: z.string().trim().min(2).max(60).optional().default('diagnostics'),
  icon: z.string().trim().max(200).nullish(),
  duration: z.string().trim().max(120).nullish(),
  warranty: z.boolean().optional(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
  displayOnSite: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(10_000).optional(),
})
export const serviceUpdateSchema = serviceCreateSchema.partial()

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug,
  description: z.string().trim().max(5_000).nullish(),
})
export const categoryUpdateSchema = categoryCreateSchema.partial()

export const requestCreateSchema = z.object({
  name: z.string().trim().min(2, 'Укажите имя').max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{6,20}$/, 'Некорректный телефон'),
  email: z.string().trim().email('Некорректный email').max(200).optional().or(z.literal('')),
  type: z.enum(['PRODUCT', 'SERVICE']),
  productId: id.optional(),
  serviceId: id.optional(),
  message: z.string().trim().max(5_000).optional(),
  // Honeypot: скрытое поле должно остаться пустым
  website: z.string().max(0).optional(),
})

export const componentCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  nameEn: z.string().trim().max(200).nullish(),
  slug,
  category: z.enum([
    'BASE',
    'FRAME',
    'MOTOR',
    'DRIVE_ROLLER',
    'IDLER_ROLLER',
    'TENSIONER',
    'BELT',
    'GUARD',
    'ACCESSORY',
  ]),
  description: z.string().trim().max(20_000).nullish(),
  descriptionEn: z.string().trim().max(20_000).nullish(),
  model3DUrl: url.nullish(),
  thumbnailUrl: url.nullish(),
  position: z.any().optional(),
  rotation: z.any().optional(),
  scale: z.any().optional(),
  specifications: z.any().optional(),
  price: priceNumber,
  stock: z.number().int().min(0).max(1_000_000).optional(),
  compatibleWith: z.array(id).max(200).optional(),
  active: z.boolean().optional(),
  isDefault: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(10_000).optional(),
})

export const assemblyNodeCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  nameEn: z.string().trim().max(200).nullish(),
  slug,
  nodeType: z.string().trim().min(2).max(60),
  description: z.string().trim().max(20_000).nullish(),
  descriptionEn: z.string().trim().max(20_000).nullish(),
  isRequired: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(10_000).optional(),
  mountPoints: z.any().optional(),
})

export const configCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().max(5_000).nullish(),
  configuration: z.record(z.string().min(1).max(60), id),
  basePrice: priceNumber.optional(),
  componentsTotal: priceNumber.optional(),
  discount: priceNumber.optional(),
  totalPrice: priceNumber.optional(),
  isPublic: z.boolean().optional(),
  isPreset: z.boolean().optional(),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Некорректный email').max(200),
  password: z.string().min(6, 'Минимум 6 символов').max(200),
  code: z.string().trim().regex(/^\d{6}$/, 'Код из 6 цифр').optional(),
  sessionId: z.string().trim().max(64).optional(),
})

export const requestStatusSchema = z.object({
  status: z.enum(['NEW', 'PROCESSING', 'COMPLETED', 'CANCELLED']),
})

export const navigationSchema = z.object({
  type: z.enum(['header', 'footer', 'sidebar']),
  label: z.string().trim().min(1).max(120),
  url: z.string().trim().min(1).max(500),
  position: z.enum(['left', 'center', 'right']).optional(),
  order: z.number().int().min(0).max(1000).optional(),
  active: z.boolean().optional(),
  isMain: z.boolean().optional(),
})

export const seoSchema = z.object({
  page: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(300),
  description: z.string().trim().max(600).optional(),
  keywords: z.string().trim().max(600).optional(),
  canonical: z.string().trim().max(500).optional(),
  ogTitle: z.string().trim().max(300).optional(),
  ogDescription: z.string().trim().max(600).optional(),
  ogImage: z.string().trim().max(500).optional(),
  twitterCard: z.string().trim().max(60).optional(),
  twitterTitle: z.string().trim().max(300).optional(),
  active: z.boolean().optional(),
})

export const seoUpdateSchema = seoSchema.partial()
export const navigationUpdateSchema = navigationSchema.partial()

const phoneSchema = z
  .string()
  .trim()
  .regex(/^[+\d][\d\s()-]{6,20}$/, 'Некорректный телефон')

export const orderItemSchema = z.object({
  productId: z.string().trim().min(1).max(64).optional(),
  name: z.string().trim().min(1).max(200).optional(),
  price: z.number().min(0).max(100_000_000).optional(),
  quantity: z.number().int().min(1).max(100).default(1),
})

export const orderCreateSchema = z.object({
  name: z.string().trim().min(2, 'Укажите имя').max(120),
  phone: phoneSchema,
  email: z.string().trim().email('Некорректный email').max(200).optional().or(z.literal('')),
  comment: z.string().trim().max(2_000).optional(),
  source: z.enum(['cart', 'constructor']).optional(),
  items: z.array(orderItemSchema).min(1, 'Корзина пуста').max(50),
  website: z.string().max(0).optional(),
})

export const orderStatusUpdateSchema = z.object({
  status: z.enum(['NEW', 'PROCESSING', 'SHIPPED', 'COMPLETED', 'CANCELLED']),
  comment: z.string().trim().max(2_000).optional(),
})

// Настройки сайта (PUT /api/settings) — все поля необязательные
export const settingsUpdateSchema = z.object({
  siteName: z.string().trim().min(1, 'Укажите название').max(120).optional(),
  tagline: z.string().trim().max(300).optional(),
  phone: z.string().trim().max(50).optional(),
  email: z.string().trim().max(200).optional(),
  address: z.string().trim().max(300).optional(),
  hours: z.string().trim().max(200).optional(),
  telegram: z.string().trim().max(300).optional(),
  whatsapp: z.string().trim().max(300).optional(),
  vk: z.string().trim().max(300).optional(),
  deliveryText: z.string().trim().max(2_000).optional(),
  announcement: z.string().trim().max(300).optional(),
  stickerWarranty: z.string().trim().max(120).optional(),
  stickerDelivery: z.string().trim().max(120).optional(),
  stickerSupport: z.string().trim().max(120).optional(),
  stickerPickup: z.string().trim().max(120).optional(),
  mcpEnabled: z.boolean().optional(),
})
