import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, orderStatusUpdateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

type Params = { params: { id: string } }

// GET /api/orders/[id] — заказ с позициями (только администратор)
export async function GET(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { items: { include: { product: { select: { id: true, slug: true, name: true } } } } },
    })
    if (!order) return NextResponse.json({ error: 'Заказ не найден' }, { status: 404 })
    return NextResponse.json({ data: order })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить заказ')
  }
}

// PUT /api/orders/[id] — смена статуса и комментария (только администратор)
export async function PUT(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, orderStatusUpdateSchema)
  if (!parsed.ok) return parsed.response

  try {
    const order = await prisma.order.update({
      where: { id: params.id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.comment !== undefined && { comment: parsed.data.comment }),
      },
      include: { items: true },
    })
    return NextResponse.json({ data: order })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось обновить заказ')
  }
}

// DELETE /api/orders/[id] — удаление заказа (только администратор)
export async function DELETE(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    await prisma.order.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось удалить заказ')
  }
}
