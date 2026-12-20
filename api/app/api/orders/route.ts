import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, orderCreateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'
import { telegramService } from '@/lib/telegram'
import { escapeHtml } from '@/lib/html'

// GET /api/orders — список заказов (только администратор)
export async function GET(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const params = new URL(request.url).searchParams
  const status = params.get('status')
  const page = Math.max(1, Number(params.get('page') || '1') || 1)
  const limit = Math.min(100, Math.max(1, Number(params.get('limit') || '25') || 25))

  const where: Record<string, unknown> = {}
  if (status && status !== 'all') where.status = status

  try {
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ])

    return NextResponse.json({
      data: orders,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить заказы')
  }
}

// POST /api/orders — оформить заказ из корзины (публично)
export async function POST(request: NextRequest) {
  const parsed = await readJson(request, orderCreateSchema)
  if (!parsed.ok) return parsed.response

  const { website, items, ...customer } = parsed.data

  // Honeypot: бот заполнил скрытое поле
  if (website) {
    return NextResponse.json({ data: { id: null, number: null } }, { status: 201 })
  }

  try {
    // Цены и названия берём из БД, а не из запроса — клиент не может подменить стоимость
    const productIds = items.map((item) => item.productId).filter((id): id is string => Boolean(id))
    const products = productIds.length
      ? await prisma.product.findMany({ where: { id: { in: productIds } } })
      : []
    const productsById = new Map(products.map((product) => [product.id, product]))

    const orderItems = items.map((item) => {
      const product = item.productId ? productsById.get(item.productId) : undefined

      if (product) {
        return {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: item.quantity ?? 1,
        }
      }

      const price = item.price ?? 0
      const name = item.name?.trim()
      if (!name) throw new Error('Позиция без названия и без привязки к товару')
      return { productId: null, name, price, quantity: item.quantity ?? 1 }
    })

    const total = orderItems.reduce(
      (sum, item) => sum + Number(item.price) * (item.quantity ?? 1),
      0
    )

    const order = await prisma.order.create({
      data: {
        customerName: customer.name,
        phone: customer.phone,
        email: customer.email || null,
        comment: customer.comment || null,
        source: customer.source || 'cart',
        total,
        items: { create: orderItems },
      },
      include: { items: true },
    })

    // Уведомление менеджеру в Telegram (не блокирует ответ клиенту)
    const chatId = process.env.TELEGRAM_CHAT_ID
    if (chatId && process.env.TELEGRAM_BOT_TOKEN) {
      const lines = [
        `🧾 <b>Новый заказ №${order.number}</b>`,
        `Клиент: ${escapeHtml(order.customerName)}`,
        `Телефон: ${escapeHtml(order.phone)}`,
        ...order.items.map(
          (item) =>
            `• ${escapeHtml(item.name)} × ${item.quantity} — ${Number(item.price) * item.quantity} ₽`
        ),
        `Итого: ${total} ₽`,
      ]
      if (order.comment) lines.push(`Комментарий: ${escapeHtml(order.comment.slice(0, 500))}`)

      telegramService.sendMessage(chatId, lines.join('\n'), 'HTML').catch((error) => {
        console.error('Telegram order notify error:', error instanceof Error ? error.message : error)
      })
    }

    return NextResponse.json({ data: order }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Позиция без названия')) {
      return NextResponse.json({ error: 'Некорректный состав заказа' }, { status: 400 })
    }
    return prismaErrorResponse(error, 'Не удалось оформить заказ')
  }
}
