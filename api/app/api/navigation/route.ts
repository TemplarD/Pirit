import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, navigationSchema } from '@/lib/validation'

/**
 * Навигация сайта.
 * TODO: перенести в БД (модель NavigationItem) вместе с миграциями.
 */

type NavRecord = {
  id: string
  type: 'header' | 'footer'
  label: string
  url: string
  position: 'left' | 'center' | 'right'
  order: number
  active: boolean
  isMain: boolean
}

const store: NavRecord[] = [
  { id: 'h-sales', type: 'header', label: 'Продажа', url: '/sales', position: 'left', order: 1, active: true, isMain: true },
  { id: 'h-repair', type: 'header', label: 'Ремонт', url: '/repair', position: 'left', order: 2, active: true, isMain: true },
  { id: 'h-constructor', type: 'header', label: 'Конструктор', url: '/constructor', position: 'left', order: 3, active: true, isMain: true },
  { id: 'h-contacts', type: 'header', label: 'Контакты', url: '/contacts', position: 'left', order: 4, active: true, isMain: true },
  { id: 'f-privacy', type: 'footer', label: 'Политика конфиденциальности', url: '/privacy', position: 'left', order: 1, active: true, isMain: false },
]

// GET /api/navigation — публичная навигация
export async function GET() {
  const data = store
    .filter((row) => row.active)
    .sort((a, b) => a.order - b.order)
  return NextResponse.json({
    data,
    pagination: { page: 1, limit: data.length, total: data.length, pages: 1 },
  })
}

// POST /api/navigation — создать пункт (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, navigationSchema)
  if (!parsed.ok) return parsed.response

  const record: NavRecord = {
    id: `nav-${Date.now()}`,
    type: parsed.data.type,
    label: parsed.data.label,
    url: parsed.data.url,
    position: parsed.data.position || 'left',
    order: parsed.data.order ?? store.length + 1,
    active: parsed.data.active ?? true,
    isMain: parsed.data.isMain ?? false,
  }

  store.push(record)
  return NextResponse.json({ data: record }, { status: 201 })
}
