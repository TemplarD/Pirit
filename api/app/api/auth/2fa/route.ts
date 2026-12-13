import { NextRequest, NextResponse } from 'next/server'
import { prisma, logSecurityEvent } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { verifyPassword, generateGoogleAuthSecret, generateBackupCodes, verifyTOTP } from '@/lib/auth'
import { readJson } from '@/lib/validation'
import { z } from 'zod'

const enableSchema = z.object({ code: z.string().trim().regex(/^\d{6}$/) })
const disableSchema = z.object({ password: z.string().min(6).max(200) })

// GET /api/auth/2fa — начать настройку: секрет для приложения-аутентификатора
export async function GET(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response
  const user = gate.user!

  try {
    const existing = await prisma.twoFactorAuth.findUnique({ where: { userId: user.id } })
    if (existing?.isEnabled) {
      return NextResponse.json({ enabled: true, message: '2FA уже включена' })
    }

    const secret = generateGoogleAuthSecret()
    const backupCodes = generateBackupCodes()

    await prisma.twoFactorAuth.upsert({
      where: { userId: user.id },
      update: { secret, backupCodes, isEnabled: false },
      create: { userId: user.id, email: user.email, secret, backupCodes, isEnabled: false },
    })

    const qrUrl = `otpauth://totp/GrinderMaster:${encodeURIComponent(user.email)}?secret=${secret}&issuer=GrinderMaster`

    return NextResponse.json({
      enabled: false,
      secret,
      qrUrl,
      backupCodes,
      instructions: [
        'Отсканируйте QR-код в приложении-аутентификаторе',
        'Введите 6-значный код для подтверждения',
        'Сохраните резервные коды в надёжном месте',
      ],
    })
  } catch (error) {
    console.error('2FA setup error:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Не удалось начать настройку 2FA' }, { status: 500 })
  }
}

// POST /api/auth/2fa — подтвердить и включить 2FA
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response
  const user = gate.user!

  const parsed = await readJson(request, enableSchema)
  if (!parsed.ok) return parsed.response

  try {
    const twoFactor = await prisma.twoFactorAuth.findUnique({ where: { userId: user.id } })
    if (!twoFactor) {
      return NextResponse.json({ error: 'Сначала запросите настройку 2FA (GET)' }, { status: 400 })
    }

    if (!verifyTOTP(parsed.data.code, twoFactor.secret)) {
      logSecurityEvent('2fa_enable_failed', { userId: user.id })
      return NextResponse.json({ error: 'Неверный код' }, { status: 400 })
    }

    await prisma.twoFactorAuth.update({ where: { userId: user.id }, data: { isEnabled: true } })
    logSecurityEvent('2fa_enabled', { userId: user.id })

    return NextResponse.json({ success: true, message: '2FA включена' })
  } catch (error) {
    console.error('2FA enable error:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Не удалось включить 2FA' }, { status: 500 })
  }
}

// DELETE /api/auth/2fa — отключить 2FA (требуется пароль)
export async function DELETE(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response
  const user = gate.user!

  const parsed = await readJson(request, disableSchema)
  if (!parsed.ok) return parsed.response

  try {
    const record = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    })

    if (!record?.passwordHash) {
      return NextResponse.json({ error: 'У пользователя нет пароля' }, { status: 400 })
    }

    const passwordOk = await verifyPassword(parsed.data.password, record.passwordHash)
    if (!passwordOk) {
      logSecurityEvent('2fa_disable_failed', { userId: user.id })
      return NextResponse.json({ error: 'Неверный пароль' }, { status: 401 })
    }

    await prisma.twoFactorAuth.update({ where: { userId: user.id }, data: { isEnabled: false } })
    logSecurityEvent('2fa_disabled', { userId: user.id })

    return NextResponse.json({ success: true, message: '2FA отключена' })
  } catch (error) {
    console.error('2FA disable error:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Не удалось отключить 2FA' }, { status: 500 })
  }
}
