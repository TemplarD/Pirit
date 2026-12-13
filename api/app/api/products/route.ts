import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { cacheGet, cacheSet, cacheInvalidate } from '@/lib/cache'
import { requireAuth, isAdminRequest } from '@/lib/auth-guard'
import { readJson, productCreateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'
import { z } from 'zod'

const listQuerySchema = z.object({
  category: z.string().trim().max(120).optional(),
  featured: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
})

function parseListQuery(request: NextRequest) {
  const params = new URL(request.url).searchParams
  const raw: Record<string, string> = {}
  params.forEach((value, key) => {
    raw[key] = value
  })
  return listQuerySchema.safeParse(raw)
}

// GET /api/products — публичный список (только опубликованные); админ видит всё
export async function GET(request: NextRequest) {
  const parsed = parseListQuery(request)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Некорректные параметры запроса' }, { status: 400 })
  }

  const { category, featured, page, limit } = parsed.data
  const admin = await isAdminRequest(request)

  const where: Record<string, unknown> = admin ? {} : { active: true, displayOnSite: true }
  if (category && category !== 'all') where.category = { slug: category }
  if (featured === 'true') where.featured = true

  const cacheKey = admin ? null : `products:${category || 'all'}:${featured || 'all'}:${page}:${limit}`
  if (cacheKey) {
    const cached = await cacheGet(cacheKey)
    if (cached) return NextResponse.json(cached)
  }

  try {
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ])

    const result = {
      data: products,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    }

    if (cacheKey) await cacheSet(cacheKey, result, 120)
    return NextResponse.json(result)
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить товары')
  }
}

// POST /api/products — создание (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, productCreateSchema)
  if (!parsed.ok) return parsed.response

  try {
    const product = await prisma.product.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || '',
        price: parsed.data.price,
        imageUrl: parsed.data.imageUrl || null,
        categoryId: parsed.data.categoryId || null,
        specifications: parsed.data.specifications ?? [],
        featured: parsed.data.featured ?? false,
        active: parsed.data.active ?? true,
        displayOnSite: parsed.data.displayOnSite ?? true,
        sortOrder: parsed.data.sortOrder ?? 0,
      },
    })

    await cacheInvalidate('products:')
    return NextResponse.json({ data: product }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось создать товар')
  }
}
