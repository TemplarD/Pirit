import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, requestStatusSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// GET /api/admin/requests — заявки для админки (персональные данные!)
export async function GET(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const params = new URL(request.url).searchParams
  const status = params.get('status')
  const type = params.get('type')
  const page = Math.max(1, Number(params.get('page') || '1') || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get('limit') || '25') || 25))

  const where: Record<string, unknown> = {}
  if (status && status !== 'all') where.status = status
  if (type && type !== 'all') where.type = type

  try {
    const [requests, total] = await Promise.all([
      prisma.request.findMany({
        where,
        include: { product: true, service: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.request.count({ where }),
    ])

    return NextResponse.json({
      data: requests,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить заявки')
  }
}

// PUT /api/admin/requests?id=... — смена статуса заявки
export async function PUT(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const id = new URL(request.url).searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'Не указан id заявки' }, { status: 400 })
  }

  const parsed = await readJson(request, requestStatusSchema)
  if (!parsed.ok) return parsed.response

  try {
    const updated = await prisma.request.update({
      where: { id },
      data: { status: parsed.data.status },
    })
    return NextResponse.json({ data: updated })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось обновить заявку')
  }
}
