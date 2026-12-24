import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { prismaErrorResponse } from '@/lib/http-errors'
import { getSiteSettings } from '@/lib/settings'
import { MCP_TOOLS } from '@/lib/mcp-tools'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// GET /api/mcp/status — состояние MCP-сервера для админки: включён ли, адрес,
// ключи, инструменты, последние вызовы (только администратор)
export async function GET(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const settings = await getSiteSettings()

    const [keysTotal, keysActive, callsTotal, calls24h, failed24h, recent] = await Promise.all([
      prisma.apiKey.count(),
      prisma.apiKey.count({ where: { isActive: true } }),
      prisma.mcpCall.count(),
      prisma.mcpCall.count({ where: { createdAt: { gte: dayAgo } } }),
      prisma.mcpCall.count({ where: { createdAt: { gte: dayAgo }, ok: false } }),
      prisma.mcpCall.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
    ])

    const origin = request.nextUrl.origin

    return NextResponse.json({
      data: {
        enabled: settings.mcpEnabled,
        endpoint: `${origin}/api/mcp`,
        keys: { total: keysTotal, active: keysActive },
        calls: { total: callsTotal, last24h: calls24h, failed24h },
        tools: MCP_TOOLS.map((tool) => ({ name: tool.name, description: tool.description })),
        recentCalls: recent.map((call) => ({
          id: call.id,
          tool: call.tool,
          keyName: call.keyName,
          ok: call.ok,
          error: call.error,
          durationMs: call.durationMs,
          createdAt: call.createdAt,
        })),
      },
    })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить состояние MCP')
  }
}
