import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, requestCreateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'
import { telegramService } from '@/lib/telegram'

// POST /api/requests — публичная заявка с сайта
export async function POST(request: NextRequest) {
  const parsed = await readJson(request, requestCreateSchema)
  if (!parsed.ok) return parsed.response

  const { website, ...data } = parsed.data

  // Honeypot: бот заполнил скрытое поле — отвечаем «успехом», но ничего не создаём
  if (website) {
    return NextResponse.json({ data: { id: null } }, { status: 201 })
  }

  try {
    const created = await prisma.request.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        type: data.type,
        productId: data.productId || null,
        serviceId: data.serviceId || null,
        message: data.message || null,
        status: 'NEW',
      },
      include: {
        product: { include: { category: true } },
        service: true,
      },
    })

    // Уведомление менеджеру в Telegram (не блокирует ответ клиенту)
    const chatId = process.env.TELEGRAM_CHAT_ID
    if (chatId && process.env.TELEGRAM_BOT_TOKEN) {
      const lines = [
        '🔔 <b>Новая заявка</b>',
        `Тип: ${created.type === 'PRODUCT' ? 'покупка' : 'ремонт'}`,
        `Имя: ${escapeHtml(created.name)}`,
        `Телефон: ${escapeHtml(created.phone)}`,
      ]
      if (created.email) lines.push(`Email: ${escapeHtml(created.email)}`)
      if (created.product) lines.push(`Товар: ${escapeHtml(created.product.name)}`)
      if (created.service) lines.push(`Услуга: ${escapeHtml(created.service.name)}`)
      if (created.message) lines.push(`Сообщение: ${escapeHtml(created.message.slice(0, 800))}`)

      telegramService.sendMessage(chatId, lines.join('\n'), 'HTML').catch((error) => {
        console.error('Telegram notify error:', error instanceof Error ? error.message : error)
      })
    }

    return NextResponse.json({ data: created }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось создать заявку')
  }
}

// GET /api/requests — список заявок (только администратор, содержит персональные данные)
export async function GET(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const params = new URL(request.url).searchParams
  const status = params.get('status')
  const type = params.get('type')
  const page = Math.max(1, Number(params.get('page') || '1') || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get('limit') || '20') || 20))

  const where: Record<string, unknown> = {}
  if (status && status !== 'all') where.status = status
  if (type && type !== 'all') where.type = type

  try {
    const [requests, total] = await Promise.all([
      prisma.request.findMany({
        where,
        include: { product: { include: { category: true } }, service: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.request.count({ where }),
    ])

    return NextResponse.json({
      data: requests,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить заявки')
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
