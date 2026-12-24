import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { authenticateMcpKey, type McpAuth } from '@/lib/api-key'
import { MCP_TOOLS, findMcpTool } from '@/lib/mcp-tools'
import { getSiteSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * MCP-сервер сайта: JSON-RPC 2.0 поверх HTTP (Streamable HTTP без SSE-потока,
 * stateless — сервер не хранит сессий). Агент авторизуется ключом из админки:
 *   Authorization: Bearer <ключ>
 * Поддерживаются методы: initialize, notifications/*, ping, tools/list, tools/call.
 */

const SERVER_INFO = { name: 'grindermaster-site', version: '1.0.0' }
const SUPPORTED_PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05']
const DEFAULT_PROTOCOL = '2025-06-18'

type RpcId = string | number | null
type JsonRpcMessage = { jsonrpc?: string; id?: RpcId; method?: string; params?: Record<string, unknown> }

const rpcResult = (id: RpcId, result: unknown) => ({ jsonrpc: '2.0', id, result })
const rpcError = (id: RpcId, code: number, message: string) => ({
  jsonrpc: '2.0',
  id,
  error: { code, message },
})

async function logCall(entry: {
  tool: string
  auth: McpAuth
  ok: boolean
  durationMs: number
  error?: string
  args?: unknown
}) {
  try {
    await prisma.mcpCall.create({
      data: {
        tool: entry.tool,
        keyId: entry.auth.keyId,
        keyName: entry.auth.keyName,
        ok: entry.ok,
        error: entry.error ? entry.error.slice(0, 500) : null,
        durationMs: entry.durationMs,
        args: (entry.args ?? undefined) as object | undefined,
      },
    })
  } catch (error) {
    console.error('MCP call log error:', error instanceof Error ? error.message : error)
  }
}

async function handleMessage(message: JsonRpcMessage, auth: McpAuth): Promise<unknown | null> {
  if (!message || typeof message !== 'object' || typeof message.method !== 'string') {
    return rpcError(message && message.id !== undefined ? message.id : null, -32600, 'Invalid Request')
  }

  const { id, method, params } = message
  const rpcId: RpcId = id === undefined ? null : id
  const isNotification = id === undefined || id === null

  switch (method) {
    case 'initialize': {
      const requested = typeof params?.protocolVersion === 'string' ? params.protocolVersion : ''
      const protocolVersion = SUPPORTED_PROTOCOLS.includes(requested) ? requested : DEFAULT_PROTOCOL
      return rpcResult(rpcId, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions:
          'MCP-сервер сайта «ГриндерМастер». Инструменты: настройки сайта, товары, услуги, заказы, заявки, ' +
          'навигация, SEO, сводка и состояние сервиса.',
      })
    }

    case 'notifications/initialized':
    case 'notifications/cancelled':
      return null

    case 'ping':
      return rpcResult(rpcId, {})

    case 'tools/list':
      return rpcResult(rpcId, {
        tools: MCP_TOOLS.map((tool) => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        })),
      })

    case 'tools/call': {
      const name = typeof params?.name === 'string' ? params.name : ''
      const args = (params?.arguments ?? {}) as unknown
      const tool = findMcpTool(name)
      if (!tool) return rpcError(rpcId, -32602, `Unknown tool: ${name || '(пусто)'}`)

      const started = Date.now()
      try {
        const data = await tool.handler(args)
        await logCall({ tool: name, auth, ok: true, durationMs: Date.now() - started, args })
        const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2)
        return rpcResult(rpcId, { content: [{ type: 'text', text }], isError: false })
      } catch (error) {
        const messageText = error instanceof Error ? error.message : String(error)
        await logCall({
          tool: name,
          auth,
          ok: false,
          durationMs: Date.now() - started,
          error: messageText,
          args,
        })
        return rpcResult(rpcId, {
          content: [{ type: 'text', text: `Ошибка: ${messageText}` }],
          isError: true,
        })
      }
    }

    default:
      if (isNotification) return null
      return rpcError(rpcId, -32601, `Method not found: ${method}`)
  }
}

export async function POST(request: NextRequest) {
  const authResult = await authenticateMcpKey(request)
  if (!authResult.ok) {
    return NextResponse.json(rpcError(null, -32001, authResult.error), { status: authResult.status })
  }

  const settings = await getSiteSettings()
  if (!settings.mcpEnabled) {
    return NextResponse.json(
      rpcError(null, -32002, 'MCP-сервер отключён в админке (Настройки → MCP-агент)'),
      { status: 403 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(rpcError(null, -32700, 'Parse error: тело запроса не JSON'), { status: 400 })
  }

  if (Array.isArray(body)) {
    const responses = (
      await Promise.all(body.map((message) => handleMessage(message as JsonRpcMessage, authResult.auth)))
    ).filter(Boolean)

    if (responses.length === 0) return new NextResponse(null, { status: 202 })
    return NextResponse.json(responses)
  }

  const response = await handleMessage(body as JsonRpcMessage, authResult.auth)
  if (!response) return new NextResponse(null, { status: 202 })
  return NextResponse.json(response)
}

// GET без SSE-потока не поддерживается — клиенту нужен POST
export async function GET() {
  return NextResponse.json(
    rpcError(null, -32000, 'Используйте POST /api/mcp с JSON-RPC 2.0 и заголовком Authorization: Bearer <ключ>'),
    { status: 405 }
  )
}
