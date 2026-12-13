/**
 * Работа с IP-адресами: нормализация, извлечение из запроса, проверка по списку.
 * Модуль не зависит от Node API — используется и в middleware (Edge runtime).
 */

/** Убирает IPv6-префикс, порт и квадратные скобки. */
export function normalizeIp(raw?: string | null): string {
  if (!raw) return 'unknown'
  let ip = raw.trim()
  if (ip.startsWith('[')) {
    // [::1]:5432
    ip = ip.slice(1, ip.indexOf(']') === -1 ? undefined : ip.indexOf(']'))
  } else if (ip.includes(':') && ip.includes('.') && ip.lastIndexOf(':') > ip.lastIndexOf('.')) {
    // 127.0.0.1:5432
    ip = ip.slice(0, ip.lastIndexOf(':'))
  }
  if (ip.startsWith('::ffff:')) ip = ip.slice(7)
  return ip || 'unknown'
}

/** Достаёт IP клиента из стандартных заголовков прокси. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) return normalizeIp(forwarded.split(',')[0])
  return normalizeIp(headers.get('x-real-ip') || headers.get('cf-connecting-ip'))
}

const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/

function ipv4ToInt(ip: string): number | null {
  const m = IPV4_RE.exec(ip)
  if (!m) return null
  const parts = m.slice(1).map(Number)
  if (parts.some((p) => p < 0 || p > 255)) return null
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

function inCidr(ip: string, cidr: string): boolean {
  const [network, prefixRaw] = cidr.split('/')
  const prefix = Number(prefixRaw)
  const ipNum = ipv4ToInt(ip)
  const netNum = ipv4ToInt(network)
  if (ipNum === null || netNum === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return false
  }
  if (prefix === 0) return true
  const mask = prefix === 32 ? 0xffffffff : (0xffffffff << (32 - prefix)) >>> 0
  return (ipNum & mask) === (netNum & mask)
}

/**
 * Проверяет, разрешён ли IP.
 * Поддерживает точные адреса, CIDR для IPv4 и loopback (127.0.0.1 / ::1 / localhost).
 */
export function isIpAllowed(ip: string, rules: readonly string[]): boolean {
  const addr = normalizeIp(ip)
  if (!rules.length) return true
  if (!addr || addr === 'unknown') return false
  const isLoopback = addr === '127.0.0.1' || addr === '::1' || addr === 'localhost'

  for (const ruleRaw of rules) {
    const rule = ruleRaw.trim()
    if (!rule) continue
    if (rule === addr) return true
    if (isLoopback && (rule === '127.0.0.1' || rule === '::1' || rule === 'localhost')) return true
    if (rule.includes('/') && inCidr(addr, rule)) return true
    // draft: ::ffff:127.0.0.1
    if (rule === '127.0.0.1' && addr === '::ffff:127.0.0.1') return true
  }
  return false
}

/** Разбирает список правил из переменной окружения через запятую. */
export function parseIpRules(value?: string | null): string[] {
  if (!value) return []
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
}
