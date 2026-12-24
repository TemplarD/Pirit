import { NextRequest, NextResponse } from 'next/server'
import { clientIp, isIpAllowed, parseIpRules } from './lib/ip'
import { rateLimit } from './lib/rate-limit'

/**
 * Middleware (Edge runtime).
 * Здесь только дешёвые проверки: заголовки, IP-allowlist, лимиты частоты.
 * Проверка сессии живёт в маршрутах (lib/auth-guard.ts), потому что требует БД.
 */

const IP_RULES = parseIpRules(process.env.ADMIN_IP_ALLOWLIST)

// Эндпоинты, доступные только с разрешённых IP (дополнительно к авторизации)
const IP_PROTECTED_PREFIXES = ['/api/admin', '/api/logs']

// Лимиты частоты: путь, метод, лимит, окно
const RATE_RULES: Array<{ path: string; method?: string; limit: number; windowMs: number }> = [
  { path: '/api/auth/login', method: 'POST', limit: 10, windowMs: 10 * 60_000 },
  { path: '/api/auth/2fa', method: 'POST', limit: 20, windowMs: 10 * 60_000 },
  { path: '/api/requests', method: 'POST', limit: 5, windowMs: 10 * 60_000 },
  { path: '/api/configs', method: 'POST', limit: 20, windowMs: 10 * 60_000 },
  { path: '/api/', limit: 600, windowMs: 60_000 },
]

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:3003',
  'http://localhost:3004',
]

// CSRF (double-submit): для изменяющих запросов, авторизованных только cookie,
// нужен заголовок X-CSRF-Token, равный cookie csrf_token.
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])
const CSRF_EXEMPT_PREFIXES = [
  '/api/auth/', // вход, 2FA, привязка Telegram — до появления сессии
  '/api/requests', // публичные формы сайта
  '/api/orders',
  '/api/configs',
  '/api/analytics',
  '/api/logs',
  '/api/upload',
]
const CSRF_COOKIE = 'csrf_token'
const CSRF_HEADER = 'x-csrf-token'

function newCsrfToken(): string {
  try {
    return crypto.randomUUID().replace(/-/g, '')
  } catch {
    // крайне старый рантайм — псевдослучайный токен
    return Math.random().toString(36).slice(2) + Date.now().toString(36)
  }
}

/** Ставит cookie csrf_token, если её ещё нет (читается из JS для заголовка). */
function ensureCsrfCookie(response: NextResponse, request: NextRequest): NextResponse {
  if (request.cookies.get(CSRF_COOKIE)?.value) return response
  response.cookies.set({
    name: CSRF_COOKIE,
    value: newCsrfToken(),
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
  return response
}

function csrfValid(request: NextRequest): boolean {
  const header = request.headers.get(CSRF_HEADER)
  const cookie = request.cookies.get(CSRF_COOKIE)?.value
  return Boolean(header && cookie && header === cookie)
}

function allowedOrigins(): string[] {
  const fromEnv = (process.env.CORS_ALLOWED_ORIGINS || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
  return fromEnv.length ? fromEnv : DEFAULT_ALLOWED_ORIGINS
}

function applySecurityHeaders(response: NextResponse, request: NextRequest): NextResponse {
  const isApi = request.nextUrl.pathname.startsWith('/api')

  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }

  if (isApi) {
    ensureCsrfCookie(response, request)

    const origin = request.headers.get('origin')
    if (origin && allowedOrigins().includes(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin)
      response.headers.set('Vary', 'Origin')
      response.headers.set('Access-Control-Allow-Credentials', 'true')
      response.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
      response.headers.set('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-CSRF-Token')
      response.headers.set('Access-Control-Max-Age', '600')
    }
  }

  return response
}

function tooManyRequests(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { error: 'Слишком много запросов. Попробуйте позже.' },
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
  )
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const ip = clientIp(request.headers)

  // CORS preflight
  if (request.method === 'OPTIONS' && pathname.startsWith('/api')) {
    return applySecurityHeaders(new NextResponse(null, { status: 204 }), request)
  }

  // IP-allowlist для админских маршрутов (работает, если список задан)
  if (IP_RULES.length && IP_PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    if (!isIpAllowed(ip, IP_RULES)) {
      console.warn('[security] blocked by IP allowlist', { ip, pathname })
      return applySecurityHeaders(
        NextResponse.json({ error: 'Доступ с этого IP запрещён' }, { status: 403 }),
        request
      )
    }
  }

  // CSRF (double-submit): изменяющие запросы, авторизованные только cookie
  // (без Authorization-заголовка), обязаны прислать X-CSRF-Token = cookie csrf_token
  if (
    pathname.startsWith('/api') &&
    MUTATING_METHODS.has(request.method) &&
    request.cookies.get('admin_token')?.value &&
    !request.headers.get('authorization') &&
    !CSRF_EXEMPT_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
    !csrfValid(request)
  ) {
    console.warn('[security] csrf mismatch', { pathname, method: request.method })
    return applySecurityHeaders(
      NextResponse.json({ error: 'CSRF-токен не совпадает' }, { status: 403 }),
      request
    )
  }

  // Лимиты частоты
  for (const rule of RATE_RULES) {
    if (!pathname.startsWith(rule.path)) continue
    if (rule.method && request.method !== rule.method) continue

    const key = `${rule.path}:${rule.method || 'ALL'}:${ip}`
    const result = rateLimit(key, rule.limit, rule.windowMs)
    if (!result.allowed) {
      console.warn('[security] rate limit exceeded', { ip, pathname, method: request.method })
      return applySecurityHeaders(tooManyRequests(result.retryAfterSeconds), request)
    }
    break
  }

  return applySecurityHeaders(NextResponse.next(), request)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
