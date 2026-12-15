import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth-guard'
import { readJson, seoSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

// GET /api/seo — публичный список активных SEO-настроек
export async function GET(request: NextRequest) {
  const params = new URL(request.url).searchParams
  const page = params.get('page')

  try {
    const data = await prisma.seoSettings.findMany({
      where: page ? { page } : { active: true },
      orderBy: { page: 'asc' },
    })

    return NextResponse.json({
      data,
      pagination: { page: 1, limit: data.length, total: data.length, pages: 1 },
    })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить SEO-настройки')
  }
}

// POST /api/seo — создать или обновить настройки страницы (только администратор)
export async function POST(request: NextRequest) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, seoSchema)
  if (!parsed.ok) return parsed.response
  const d = parsed.data

  try {
    const record = await prisma.seoSettings.upsert({
      where: { page: d.page },
      update: {
        title: d.title,
        description: d.description ?? null,
        keywords: d.keywords ?? null,
        canonical: d.canonical ?? null,
        ogTitle: d.ogTitle ?? null,
        ogDescription: d.ogDescription ?? null,
        ogImage: d.ogImage ?? null,
        twitterCard: d.twitterCard ?? null,
        twitterTitle: d.twitterTitle ?? null,
        active: d.active ?? true,
      },
      create: {
        page: d.page,
        title: d.title,
        description: d.description ?? null,
        keywords: d.keywords ?? null,
        canonical: d.canonical ?? null,
        ogTitle: d.ogTitle ?? null,
        ogDescription: d.ogDescription ?? null,
        ogImage: d.ogImage ?? null,
        twitterCard: d.twitterCard ?? null,
        twitterTitle: d.twitterTitle ?? null,
        active: d.active ?? true,
      },
    })

    return NextResponse.json({ data: record }, { status: 201 })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось сохранить SEO-настройки')
  }
}
