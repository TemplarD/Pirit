import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, configCreateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// GET /api/configs — сохранённые конфигурации конструктора
// Публично отдаём только пресеты и публичные конфигурации, админ видит всё.
export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams
  const isPreset = params.get('preset')
  const isPublic = params.get('public')

  const where: Record<string, unknown> = { isActive: true }
  if (isPreset !== null) where.isPreset = isPreset === 'true'
  if (isPublic !== null) where.isPublic = isPublic === 'true'

  const admin = await requireAuth(request)
  if (admin.response) {
    where.OR = [{ isPublic: true }, { isPreset: true }]
  }

  try {
    const configs = await prisma.grinderConfig.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    return NextResponse.json({ data: configs })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить конфигурации')
  }
}

// POST /api/configs — сохранить конфигурацию из конструктора
export async function POST(request: NextRequest) {
  const parsed = await readJson(request, configCreateSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const config = await prisma.grinderConfig.create({
      data: {
        name: d.name,
        description: d.description ?? null,
        configuration: d.configuration,
        basePrice: d.basePrice ?? 0,
        componentsTotal: d.componentsTotal ?? 0,
        discount: d.discount ?? 0,
        totalPrice: d.totalPrice ?? 0,
        isPublic: d.isPublic ?? false,
        isPreset: d.isPreset ?? false,
        isActive: true,
      },
    })

    return NextResponse.json({ data: config }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось сохранить конфигурацию')
  }
}
