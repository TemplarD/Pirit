import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, navigationUpdateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

type Params = { params: { id: string } }

// GET /api/navigation/[id]
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const record = await prisma.navigationItem.findUnique({ where: { id: params.id } })
    if (!record) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
    return NextResponse.json({ data: record })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить пункт навигации')
  }
}

// PUT /api/navigation/[id] — обновление (только администратор)
export async function PUT(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, navigationUpdateSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const record = await prisma.navigationItem.update({
      where: { id: params.id },
      data: {
        ...(d.type !== undefined && { type: d.type }),
        ...(d.label !== undefined && { label: d.label }),
        ...(d.url !== undefined && { url: d.url }),
        ...(d.position !== undefined && { position: d.position }),
        ...(d.order !== undefined && { order: d.order }),
        ...(d.active !== undefined && { active: d.active }),
        ...(d.isMain !== undefined && { isMain: d.isMain }),
      },
    })
    return NextResponse.json({ data: record })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось обновить пункт навигации')
  }
}

// DELETE /api/navigation/[id] — удаление (только администратор)
export async function DELETE(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    await prisma.navigationItem.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось удалить пункт навигации')
  }
}
