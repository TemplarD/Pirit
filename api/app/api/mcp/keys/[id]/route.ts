import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { prismaErrorResponse } from '@/lib/http-errors'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Params = { params: { id: string } }

// DELETE /api/mcp/keys/[id] — отозвать ключ MCP (только администратор)
export async function DELETE(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    const key = await prisma.apiKey.update({
      where: { id: params.id },
      data: { isActive: false },
    })
    return NextResponse.json({ data: { id: key.id, isActive: key.isActive } })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось отозвать ключ MCP')
  }
}
