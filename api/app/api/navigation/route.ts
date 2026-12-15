import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, navigationSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// GET /api/navigation — публичная навигация (активные пункты по порядку)
export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams
  const type = params.get('type')
  const all = params.get('all') === 'true'

  try {
    const data = await prisma.navigationItem.findMany({
      where: {
        ...(type ? { type } : {}),
        ...(all ? {} : { active: true }),
      },
      orderBy: [{ type: 'asc' }, { order: 'asc' }],
    })

    return NextResponse.json({
      data,
      pagination: { page: 1, limit: data.length, total: data.length, pages: 1 },
    })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить навигацию')
  }
}

// POST /api/navigation — создать пункт (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, navigationSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const total = await prisma.navigationItem.count({ where: { type: d.type } })

    const record = await prisma.navigationItem.create({
      data: {
        type: d.type,
        label: d.label,
        url: d.url,
        position: d.position || 'left',
        order: d.order ?? total + 1,
        active: d.active ?? true,
        isMain: d.isMain ?? false,
      },
    })

    return NextResponse.json({ data: record }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось создать пункт навигации')
  }
}
