import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, componentCreateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// GET /api/components — компоненты конструктора
export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams
  const category = params.get('category')
  const active = params.get('active')

  const where: Record<string, unknown> = {}
  if (category && category !== 'all') where.category = category
  if (active !== null && active !== '') where.active = active === 'true'

  try {
    const components = await prisma.component.findMany({
      where,
      include: { assemblyNodes: true },
      orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
    })
    return NextResponse.json({ data: components })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить компоненты')
  }
}

// POST /api/components — создание (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, componentCreateSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const component = await prisma.component.create({
      data: {
        name: d.name,
        nameEn: d.nameEn ?? null,
        slug: d.slug,
        category: d.category,
        description: d.description ?? null,
        descriptionEn: d.descriptionEn ?? null,
        model3DUrl: d.model3DUrl ?? null,
        thumbnailUrl: d.thumbnailUrl ?? null,
        position: d.position ?? undefined,
        rotation: d.rotation ?? undefined,
        scale: d.scale ?? undefined,
        specifications: d.specifications ?? {},
        price: d.price,
        stock: d.stock ?? 0,
        compatibleWith: d.compatibleWith ?? [],
        active: d.active ?? true,
        isDefault: d.isDefault ?? false,
        sortOrder: d.sortOrder ?? 0,
      },
      include: { assemblyNodes: true },
    })

    return NextResponse.json({ data: component }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось создать компонент')
  }
}
