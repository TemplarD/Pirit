import { NextRequest } from 'next/server'
import { prisma } from './db'
import { clientIp, isIpAllowed, parseIpRules } from './ip'

export type McpAuth = { keyId: string; keyName: string }

export type McpAuthResult =
  | { ok: true; auth: McpAuth }
  | { ok: false; status: number; error: string }

/**
 * Проверка API-ключа MCP-клиента: Authorization: Bearer <ключ из админки>.
 * Ключ должен быть активен, не просрочен и (если задан список) с разрешённого IP.
 */
export async function authenticateMcpKey(request: NextRequest): Promise<McpAuthResult> {
  const header = request.headers.get('authorization') || ''
  const match = header.match(/^Bearer\s+(.+)$/i)
  const token = match?.[1]?.trim()
  if (!token) {
    return { ok: false, status: 401, error: 'Требуется заголовок Authorization: Bearer <ключ MCP>' }
  }

  let key
  try {
    key = await prisma.apiKey.findUnique({ where: { key: token } })
  } catch (error) {
    console.error('MCP key lookup error:', error instanceof Error ? error.message : error)
    return { ok: false, status: 500, error: 'Ошибка проверки ключа' }
  }

  if (!key || !key.isActive) {
    return { ok: false, status: 401, error: 'Ключ не найден или отозван' }
  }
  if (key.expiresAt && key.expiresAt <= new Date()) {
    return { ok: false, status: 401, error: 'Срок действия ключа истёк' }
  }

  if (key.allowedIps.length > 0) {
    const rules = parseIpRules(key.allowedIps.join(','))
    if (!isIpAllowed(clientIp(request.headers), rules)) {
      return { ok: false, status: 403, error: 'IP-адрес не разрешён для этого ключа' }
    }
  }

  // Время последнего использования — для админки (не блокируем ответ)
  prisma.apiKey
    .update({ where: { id: key.id }, data: { lastUsedAt: new Date() } })
    .catch(() => {})

  return { ok: true, auth: { keyId: key.id, keyName: key.name } }
}
