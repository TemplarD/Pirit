import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, assemblyNodeCreateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// GET /api/assembly-nodes — узлы сборки с активными компонентами
export async function GET() {
  try {
    const nodes = await prisma.assemblyNode.findMany({
      include: { components: { where: { active: true }, orderBy: { sortOrder: 'asc' } } },
      orderBy: { sortOrder: 'asc' },
    })
    return NextResponse.json({ data: nodes })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить узлы сборки')
  }
}

// POST /api/assembly-nodes — создание (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, assemblyNodeCreateSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const node = await prisma.assemblyNode.create({
      data: {
        name: d.name,
        nameEn: d.nameEn ?? null,
        slug: d.slug,
        nodeType: d.nodeType,
        description: d.description ?? null,
        descriptionEn: d.descriptionEn ?? null,
        isRequired: d.isRequired ?? true,
        sortOrder: d.sortOrder ?? 0,
        mountPoints: d.mountPoints ?? undefined,
      },
      include: { components: true },
    })

    return NextResponse.json({ data: node }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось создать узел сборки')
  }
}
