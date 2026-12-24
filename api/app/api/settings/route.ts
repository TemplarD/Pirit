import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, settingsUpdateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// Маршрут читает БД, поэтому не должен пререндериться статически:
// статически оптимизированный GET разрешает только GET/HEAD, а PUT получал 405.
export const dynamic = 'force-dynamic'

/** Значения по умолчанию — используются, пока настройки не сохранены в админке. */
const DEFAULTS = {
  id: 'singleton',
  siteName: 'ГриндерМастер',
  tagline: 'Профессиональные гриндеры и ленточно-шлифовальные станки',
  phone: '+7 (495) 123-45-67',
  email: 'info@grindermaster.ru',
  address: '115088, Москва, Промышленная ул., 15',
  hours: 'Пн–Пт 9:00–18:00, Сб 10:00–16:00',
  telegram: '',
  whatsapp: '',
  vk: '',
  deliveryText: '',
  announcement: '',
  updatedAt: null as Date | null,
}

// GET /api/settings — публичные настройки сайта (контакты, соцсети, тексты)
export async function GET() {
  try {
    const data = await prisma.siteSettings.findUnique({ where: { id: 'singleton' } })
    return NextResponse.json({ data: data ?? DEFAULTS })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить настройки сайта')
  }
}

// PUT /api/settings — сохранить настройки (только администратор)
export async function PUT(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, settingsUpdateSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const data = await prisma.siteSettings.upsert({
      where: { id: 'singleton' },
      update: { ...d },
      create: { id: 'singleton', ...d },
    })

    return NextResponse.json({ data })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось сохранить настройки сайта')
  }
}
