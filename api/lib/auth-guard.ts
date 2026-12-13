import { NextRequest, NextResponse } from 'next/server'
import { prisma } from './db'

export const SESSION_COOKIE = 'admin_token'
export const SESSION_TTL_HOURS = 24

export type SessionUser = {
  id: string
  email: string
  name: string | null
  role: 'USER' | 'ADMIN'
}

export type GuardOk = { user: SessionUser; response: null }
export type GuardFail = { user: null; response: NextResponse }

/** Токен из заголовка Authorization или из httpOnly-cookie. */
export function extractToken(request: NextRequest): string | null {
  const header = request.headers.get('authorization')
  if (header) {
    const [scheme, value] = header.split(' ')
    if (scheme?.toLowerCase() === 'bearer' && value) return value.trim()
  }
  const cookie = request.cookies.get(SESSION_COOKIE)?.value
  return cookie?.trim() || null
}

export function unauthorized(message = 'Требуется авторизация'): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 })
}

export function forbidden(message = 'Недостаточно прав'): NextResponse {
  return NextResponse.json({ error: message }, { status: 403 })
}

/** Возвращает активного пользователя по токену сессии или null. */
export async function getSessionUser(request: NextRequest): Promise<SessionUser | null> {
  const token = extractToken(request)
  if (!token) return null

  try {
    const session = await prisma.authSession.findUnique({
      where: { token },
      include: { user: { select: { id: true, email: true, name: true, role: true } } },
    })

    if (!session || !session.isActive || session.expiresAt <= new Date()) return null

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role as SessionUser['role'],
    }
  } catch (error) {
    console.error('Session lookup error:', error)
    return null
  }
}

/** Быстрая проверка «это админ?» без выброса исключений — для публичных GET. */
export async function isAdminRequest(request: NextRequest): Promise<boolean> {
  if (!extractToken(request)) return false
  const user = await getSessionUser(request)
  return user?.role === 'ADMIN'
}

/** Гейт для маршрутов: требует авторизации (по умолчанию — роли ADMIN). */
export async function requireAuth(
  request: NextRequest,
  roles: SessionUser['role'][] = ['ADMIN']
): Promise<GuardOk | GuardFail> {
  const user = await getSessionUser(request)
  if (!user) return { user: null, response: unauthorized() }
  if (!roles.includes(user.role)) return { user: null, response: forbidden() }
  return { user, response: null }
}

/** Ставит сессионную cookie (httpOnly) на ответ. */
export function withSessionCookie(response: NextResponse, token: string, expiresAt: Date): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  })
  return response
}

/** Удаляет сессионную cookie. */
export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return response
}
