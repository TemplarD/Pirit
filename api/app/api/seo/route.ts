import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, seoSchema } from '@/lib/validation'

/**
 * SEO-настройки страниц.
 * TODO: перенести в БД (модель SeoSettings) вместе с миграциями — сейчас
 * изменения живут в памяти процесса, чтобы не ломать админку.
 */

type SeoRecord = {
  id: string
  page: string
  title: string
  description: string
  keywords: string
  active: boolean
}

const store: SeoRecord[] = [
  {
    id: 'home',
    page: 'home',
    title: 'ГриндерМастер — профессиональные гриндеры и ремонт',
    description:
      'Продажа и профессиональный ремонт гриндеров и ленточно-шлифовальных станков. Гарантия качества, сервисный центр, доставка по России.',
    keywords: 'гриндер, ленточно-шлифовальный станок, ремонт гриндера, купить гриндер',
    active: true,
  },
  {
    id: 'sales',
    page: 'sales',
    title: 'Продажа гриндеров — ГриндерМастер',
    description: 'Гриндеры и ленточно-шлифовальные станки в наличии. Подбор под задачу, доставка.',
    keywords: 'купить гриндер, гриндер цена, ленточный шлифовальный станок',
    active: true,
  },
  {
    id: 'repair',
    page: 'repair',
    title: 'Ремонт гриндеров — ГриндерМастер',
    description: 'Ремонт и обслуживание гриндеров: диагностика, замена узлов, гарантия на работы.',
    keywords: 'ремонт гриндера, сервис гриндеров',
    active: true,
  },
  {
    id: 'constructor',
    page: 'constructor',
    title: 'Конструктор гриндеров — ГриндерМастер',
    description: 'Соберите свой гриндер онлайн: узлы, компоненты и итоговая стоимость.',
    keywords: 'конструктор гриндера, собрать гриндер',
    active: true,
  },
]

// GET /api/seo — публичный список активных SEO-настроек
export async function GET() {
  return NextResponse.json({
    data: store.filter((row) => row.active),
    pagination: { page: 1, limit: store.length, total: store.length, pages: 1 },
  })
}

// POST /api/seo — создать запись (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, seoSchema)
  if (!parsed.ok) return parsed.response

  const record: SeoRecord = {
    id: parsed.data.page,
    page: parsed.data.page,
    title: parsed.data.title,
    description: parsed.data.description || '',
    keywords: parsed.data.keywords || '',
    active: parsed.data.active ?? true,
  }

  const existingIndex = store.findIndex((row) => row.id === record.id)
  if (existingIndex >= 0) store[existingIndex] = record
  else store.push(record)

  return NextResponse.json({ data: record }, { status: 201 })
}
