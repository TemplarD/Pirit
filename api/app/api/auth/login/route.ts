import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma, logSecurityEvent } from '@/lib/db'
import { verifyPassword, verifyTOTP } from '@/lib/auth'
import { readJson, loginSchema } from '@/lib/validation'
import { clientIp } from '@/lib/ip'
import { rateLimit } from '@/lib/rate-limit'
import { withSessionCookie, SESSION_TTL_HOURS } from '@/lib/auth-guard'

// Фиктивный хеш: сравнение выполняется даже для несуществующего пользователя,
// чтобы время ответа не выдавало наличие email в базе.
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEe.7VQ2zvwYCzZQ9kM0hXQ2hZ3c3nJv0hK'

// POST /api/auth/login — вход администратора (email + пароль + TOTP, если включён)
export async function POST(request: NextRequest) {
  const parsed = await readJson(request, loginSchema)
  if (!parsed.ok) return parsed.response

  const { email, password, code } = parsed.data
  const ip = clientIp(request.headers)

  // Дополнительный лимит на конкретную пару email+IP
  const limit = rateLimit(`login:${email}:${ip}`, 8, 10 * 60_000)
  if (!limit.allowed) {
    logSecurityEvent('login_rate_limited', { email, ip })
    return NextResponse.json(
      { error: 'Слишком много попыток входа. Попробуйте позже.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    )
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, role: true, passwordHash: true },
    })

    const passwordOk = await verifyPassword(password, user?.passwordHash || DUMMY_HASH)

    if (!user || !user.passwordHash || !passwordOk) {
      logSecurityEvent('login_failed', { email, ip, reason: 'bad_credentials' })
      return NextResponse.json({ error: 'Неверный email или пароль' }, { status: 401 })
    }

    if (user.role !== 'ADMIN') {
      logSecurityEvent('login_failed', { email, ip, reason: 'not_admin' })
      return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 })
    }

    // Двухфакторная аутентификация (TOTP)
    const twoFactor = await prisma.twoFactorAuth.findUnique({ where: { userId: user.id } })
    if (twoFactor?.isEnabled) {
      if (!code) {
        return NextResponse.json({ requiresTwoFactor: true, method: 'totp' }, { status: 200 })
      }
      if (!verifyTOTP(code, twoFactor.secret)) {
        logSecurityEvent('login_failed', { email, ip, reason: 'bad_totp' })
        return NextResponse.json({ error: 'Неверный или просроченный код' }, { status: 401 })
      }
    }

    // Сессия: 24 часа
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000)

    await prisma.authSession.create({
      data: { userId: user.id, email: user.email, token, expiresAt },
    })

    logSecurityEvent('login_success', { userId: user.id, email, ip })

    const response = NextResponse.json({
      success: true,
      token,
      expiresAt: expiresAt.toISOString(),
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    })

    return withSessionCookie(response, token, expiresAt)
  } catch (error) {
    console.error('Login error:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 })
  }
}
