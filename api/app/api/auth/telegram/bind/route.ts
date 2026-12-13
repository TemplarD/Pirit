import { NextRequest, NextResponse } from 'next/server'
import { prisma, logSecurityEvent } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson } from '@/lib/validation'
import { z } from 'zod'

const bindSchema = z.object({
  telegramId: z.string().trim().regex(/^\d{5,20}$/, 'Telegram ID — число'),
})

// POST /api/auth/telegram/bind — привязать Telegram к текущему администратору
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response
  const user = gate.user!

  const parsed = await readJson(request, bindSchema)
  if (!parsed.ok) return parsed.response

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { telegramId: parsed.data.telegramId },
    })
    logSecurityEvent('telegram_bound', { userId: user.id })
    return NextResponse.json({ success: true, telegramId: parsed.data.telegramId })
  } catch (error) {
    console.error('Telegram bind error:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Не удалось привязать Telegram' }, { status: 500 })
  }
}

// DELETE /api/auth/telegram/bind — отвязать Telegram
export async function DELETE(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response
  const user = gate.user!

  try {
    await prisma.user.update({ where: { id: user.id }, data: { telegramId: null } })
    logSecurityEvent('telegram_unbound', { userId: user.id })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Telegram unbind error:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Не удалось отвязать Telegram' }, { status: 500 })
  }
}
