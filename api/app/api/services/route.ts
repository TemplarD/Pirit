import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { cacheGet, cacheSet, cacheInvalidate } from '@/lib/cache'
import { requireAuth, isAdminRequest } from '@/lib/auth-guard'
import { readJson, serviceCreateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// GET /api/services — список услуг
export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams
  const category = params.get('category')
  const featured = params.get('featured')
  const page = Math.max(1, Number(params.get('page') || '1') || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get('limit') || '12') || 12))

  const admin = await isAdminRequest(request)
  const where: Record<string, unknown> = admin ? {} : { active: true, displayOnSite: true }
  if (category && category !== 'all') where.category = category
  if (featured === 'true') where.featured = true

  const cacheKey = admin ? null : `services:${category || 'all'}:${featured || 'all'}:${page}:${limit}`
  if (cacheKey) {
    const cached = await cacheGet(cacheKey)
    if (cached) return NextResponse.json(cached)
  }

  try {
    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.service.count({ where }),
    ])

    const result = {
      data: services,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    }

    if (cacheKey) await cacheSet(cacheKey, result, 120)
    return NextResponse.json(result)
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить услуги')
  }
}

// POST /api/services — создание (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, serviceCreateSchema)
  if (!parsed.ok) return parsed.response

  try {
    const service = await prisma.service.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || '',
        price: parsed.data.price,
        category: parsed.data.category || 'diagnostics',
        icon: parsed.data.icon || null,
        duration: parsed.data.duration || null,
        warranty: parsed.data.warranty ?? false,
        featured: parsed.data.featured ?? false,
        active: parsed.data.active ?? true,
        displayOnSite: parsed.data.displayOnSite ?? true,
        sortOrder: parsed.data.sortOrder ?? 0,
      },
    })

    await cacheInvalidate('services:')
    return NextResponse.json({ data: service }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось создать услугу')
  }
}
