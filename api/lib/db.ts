import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Единственный клиент Prisma на процесс.
 * Логи запросов включаем только в разработке — в продакшене они содержат данные клиентов.
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

/** JWT используется только для короткоживущих служебных токенов (2FA-флоу). */
export function generateJWT(payload: Record<string, unknown>): string {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET не задан')
  return jwt.sign(payload, secret, { expiresIn: '7d' })
}

export function verifyJWT(token: string): jwt.JwtPayload | string | null {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET не задан')
  try {
    return jwt.verify(token, secret)
  } catch {
    return null
  }
}

/** Структурный лог событий безопасности. */
export function logSecurityEvent(event: string, details: Record<string, unknown> = {}): void {
  console.log(
    JSON.stringify({
      level: 'security',
      timestamp: new Date().toISOString(),
      event,
      ...details,
    })
  )
}
