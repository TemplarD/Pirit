import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, seoUpdateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

type Params = { params: { id: string } }

// GET /api/seo/[id]
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const record = await prisma.seoSettings.findUnique({ where: { id: params.id } })
    if (!record) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
    return NextResponse.json({ data: record })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить настройки')
  }
}

// PUT /api/seo/[id] — обновление (только администратор)
export async function PUT(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, seoUpdateSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const record = await prisma.seoSettings.update({
      where: { id: params.id },
      data: {
        ...(d.page !== undefined && { page: d.page }),
        ...(d.title !== undefined && { title: d.title }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.keywords !== undefined && { keywords: d.keywords }),
        ...(d.canonical !== undefined && { canonical: d.canonical }),
        ...(d.ogTitle !== undefined && { ogTitle: d.ogTitle }),
        ...(d.ogDescription !== undefined && { ogDescription: d.ogDescription }),
        ...(d.ogImage !== undefined && { ogImage: d.ogImage }),
        ...(d.twitterCard !== undefined && { twitterCard: d.twitterCard }),
        ...(d.twitterTitle !== undefined && { twitterTitle: d.twitterTitle }),
        ...(d.active !== undefined && { active: d.active }),
      },
    })
    return NextResponse.json({ data: record })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось обновить настройки')
  }
}

// DELETE /api/seo/[id] — удаление (только администратор)
export async function DELETE(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    await prisma.seoSettings.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось удалить настройки')
  }
}
