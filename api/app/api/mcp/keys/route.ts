import { randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { prismaErrorResponse } from '@/lib/http-errors'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const createKeySchema = z.object({
  name: z.string().trim().min(2, 'Укажите название').max(80),
  expiresInDays: z.coerce.number().int().min(1).max(3650).optional(),
})

function maskKey(key: string): string {
  if (key.length <= 14) return key
  return `${key.slice(0, 12)}…${key.slice(-4)}`
}

// GET /api/mcp/keys — список ключей (только администратор), сам ключ маскируется
export async function GET(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    const keys = await prisma.apiKey.findMany({ orderBy: { createdAt: 'desc' } })
    return NextResponse.json({
      data: keys.map((key) => ({
        id: key.id,
        name: key.name,
        key: maskKey(key.key),
        isActive: key.isActive,
        allowedIps: key.allowedIps,
        expiresAt: key.expiresAt,
        lastUsedAt: key.lastUsedAt,
        createdAt: key.createdAt,
      })),
    })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить ключи MCP')
  }
}

// POST /api/mcp/keys — создать ключ; полный ключ возвращается один раз
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Некорректный JSON' }, { status: 400 })
  }

  const parsed = createKeySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((issue) => issue.message).join('; ') },
      { status: 400 }
    )
  }

  const keyValue = `pmcp_${randomBytes(24).toString('hex')}`
  const expiresAt = parsed.data.expiresInDays
    ? new Date(Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000)
    : null

  try {
    const key = await prisma.apiKey.create({
      data: { name: parsed.data.name, key: keyValue, expiresAt },
    })

    return NextResponse.json(
      {
        data: {
          id: key.id,
          name: key.name,
          key: keyValue,
          expiresAt: key.expiresAt,
          createdAt: key.createdAt,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось создать ключ MCP')
  }
}
