import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

/** Единый ответ на ошибки Prisma без утечки SQL и путей. */
export function prismaErrorResponse(error: unknown, fallback: string): NextResponse {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        return NextResponse.json(
          { error: 'Запись с такими уникальными полями уже существует' },
          { status: 409 }
        )
      case 'P2025':
        return NextResponse.json({ error: 'Запись не найдена' }, { status: 404 })
      case 'P2003':
        return NextResponse.json(
          { error: 'Связанная запись не существует' },
          { status: 400 }
        )
      default:
        break
    }
  }

  console.error(fallback, error)
  return NextResponse.json({ error: fallback }, { status: 500 })
}
