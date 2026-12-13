import { NextRequest, NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth-guard'

// POST /api/auth/verify — проверка активной сессии (токен в заголовке или cookie)
export async function POST(request: NextRequest) {
  const user = await getSessionUser(request)
  if (!user) {
    return NextResponse.json({ valid: false, error: 'Сессия недействительна' }, { status: 401 })
  }
  return NextResponse.json({ valid: true, user })
}

// GET /api/auth/verify — то же самое для удобства клиентов
export async function GET(request: NextRequest) {
  return POST(request)
}
