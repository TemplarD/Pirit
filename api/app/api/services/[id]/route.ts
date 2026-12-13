import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { cacheInvalidate } from '@/lib/cache'
import { requireAuth, isAdminRequest } from '@/lib/auth-guard'
import { readJson, serviceUpdateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

type Params = { params: { id: string } }

// GET /api/services/[id] — услуга по id (скрытые видны только админу)
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const service = await prisma.service.findUnique({ where: { id: params.id } })
    if (!service) {
      return NextResponse.json({ error: 'Услуга не найдена' }, { status: 404 })
    }

    if (!service.active || !service.displayOnSite) {
      const admin = await isAdminRequest(request)
      if (!admin) return NextResponse.json({ error: 'Услуга не найдена' }, { status: 404 })
    }

    return NextResponse.json({ data: service })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить услугу')
  }
}

// PUT /api/services/[id] — обновление (только администратор)
export async function PUT(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, serviceUpdateSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const service = await prisma.service.update({
      where: { id: params.id },
      data: {
        ...(d.name !== undefined && { name: d.name }),
        ...(d.slug !== undefined && { slug: d.slug }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.price !== undefined && { price: d.price }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.icon !== undefined && { icon: d.icon || null }),
        ...(d.duration !== undefined && { duration: d.duration || null }),
        ...(d.warranty !== undefined && { warranty: d.warranty }),
        ...(d.featured !== undefined && { featured: d.featured }),
        ...(d.active !== undefined && { active: d.active }),
        ...(d.displayOnSite !== undefined && { displayOnSite: d.displayOnSite }),
        ...(d.sortOrder !== undefined && { sortOrder: d.sortOrder }),
      },
    })

    await cacheInvalidate('services:')
    return NextResponse.json({ data: service })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось обновить услугу')
  }
}

// DELETE /api/services/[id] — удаление (только администратор)
export async function DELETE(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    await prisma.service.delete({ where: { id: params.id } })
    await cacheInvalidate('services:')
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось удалить услугу')
  }
}
