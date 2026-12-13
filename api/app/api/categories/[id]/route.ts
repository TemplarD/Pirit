import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { cacheInvalidate } from '@/lib/cache'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, categoryUpdateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

type Params = { params: { id: string } }

// GET /api/categories/[id] — категория с товарами
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: params.id },
      include: {
        products: {
          where: { active: true, displayOnSite: true },
          select: { id: true, name: true, slug: true, price: true, imageUrl: true },
        },
      },
    })

    if (!category) {
      return NextResponse.json({ error: 'Категория не найдена' }, { status: 404 })
    }

    return NextResponse.json({ data: category })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить категорию')
  }
}

// PUT /api/categories/[id] — обновление (только администратор)
export async function PUT(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, categoryUpdateSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const category = await prisma.category.update({
      where: { id: params.id },
      data: {
        ...(d.name !== undefined && { name: d.name }),
        ...(d.slug !== undefined && { slug: d.slug }),
        ...(d.description !== undefined && { description: d.description ?? null }),
      },
    })

    await cacheInvalidate('categories:')
    return NextResponse.json({ data: category })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось обновить категорию')
  }
}

// DELETE /api/categories/[id] — удаление (только администратор)
export async function DELETE(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    await prisma.category.delete({ where: { id: params.id } })
    await cacheInvalidate('categories:')
    await cacheInvalidate('products:')
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось удалить категорию')
  }
}
