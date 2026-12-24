import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, settingsUpdateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'
import { getSiteSettings, updateSiteSettings } from '@/lib/settings'

// Маршрут читает БД, поэтому не должен пререндериться статически:
// статически оптимизированный GET разрешает только GET/HEAD, а PUT получал 405.
export const dynamic = 'force-dynamic'

// GET /api/settings — публичные настройки сайта (контакты, соцсети, тексты)
export async function GET() {
  try {
    return NextResponse.json({ data: await getSiteSettings() })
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

  try {
    const data = await updateSiteSettings(parsed.data)
    return NextResponse.json({ data })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось сохранить настройки сайта')
  }
}
