import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { authenticator } from 'otplib'

/** Хеширование пароля. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

/** Проверка пароля. */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/** Случайный токен (hex). */
export function generateToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex')
}

/** Секрет для приложения-аутентификатора. */
export function generateGoogleAuthSecret(): string {
  return authenticator.generateSecret()
}

/** Проверка TOTP-кода (окно рассинхрона задаётся в настройках authenticator). */
export function verifyTOTP(token: string, secret: string): boolean {
  try {
    return authenticator.verify({ token, secret })
  } catch (error) {
    console.error('TOTP verification error:', error instanceof Error ? error.message : error)
    return false
  }
}

/** Резервные коды: криптостойкий генератор вместо Math.random(). */
export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = []
  for (let i = 0; i < count; i += 1) {
    codes.push(crypto.randomInt(10_000_000, 100_000_000).toString())
  }
  return codes
}
