import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { cacheGet, cacheSet, cacheInvalidate } from '@/lib/cache'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, categoryCreateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// GET /api/categories — список категорий с числом опубликованных товаров
export async function GET() {
  const cacheKey = 'categories:all'
  const cached = await cacheGet(cacheKey)
  if (cached) return NextResponse.json(cached)

  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: { where: { active: true, displayOnSite: true } },
          },
        },
      },
      orderBy: { name: 'asc' },
    })

    const result = { data: categories }
    await cacheSet(cacheKey, result, 300)
    return NextResponse.json(result)
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить категории')
  }
}

// POST /api/categories — создание (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, categoryCreateSchema)
  if (!parsed.ok) return parsed.response

  try {
    const category = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description ?? null,
      },
      include: { _count: { select: { products: true } } },
    })

    await cacheInvalidate('categories:')
    return NextResponse.json({ data: category }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось создать категорию')
  }
}
