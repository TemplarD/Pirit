import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { prismaErrorResponse } from '@/lib/http-errors'

export const dynamic = 'force-dynamic'

// GET /api/analytics — сводка для админки (только администратор)
export async function GET(request: import('next/server').NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  try {
    const [
      productsTotal,
      productsActive,
      servicesTotal,
      categoriesTotal,
      componentsTotal,
      requestsTotal,
      requestsNew,
      requestsLast30,
      requestsByStatus,
      requestsByType,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { active: true, displayOnSite: true } }),
      prisma.service.count(),
      prisma.category.count(),
      prisma.component.count(),
      prisma.request.count(),
      prisma.request.count({ where: { status: 'NEW' } }),
      prisma.request.count({ where: { createdAt: { gte: since } } }),
      prisma.request.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.request.groupBy({ by: ['type'], _count: { _all: true } }),
    ])

    return NextResponse.json({
      data: {
        periodDays: 30,
        products: { total: productsTotal, published: productsActive },
        services: { total: servicesTotal },
        categories: { total: categoriesTotal },
        components: { total: componentsTotal },
        requests: {
          total: requestsTotal,
          new: requestsNew,
          last30Days: requestsLast30,
          byStatus: requestsByStatus.map((row) => ({ status: row.status, count: row._count._all })),
          byType: requestsByType.map((row) => ({ type: row.type, count: row._count._all })),
        },
      },
    })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить аналитику')
  }
}
