import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/health — честная проверка состояния сервиса
export async function GET() {
  const checks: Record<string, 'ok' | 'error'> = {}
  let dbOk = true

  try {
    await prisma.$queryRaw`SELECT 1`
    checks.database = 'ok'
  } catch (error) {
    dbOk = false
    checks.database = 'error'
    console.error('Health: database check failed', error instanceof Error ? error.message : error)
  }

  const body = {
    status: dbOk ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    uptimeSeconds: Math.round(process.uptime()),
    checks,
  }

  return NextResponse.json(body, { status: dbOk ? 200 : 503 })
}
