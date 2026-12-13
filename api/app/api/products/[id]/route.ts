import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { cacheInvalidate } from '@/lib/cache'
import { requireAuth, isAdminRequest } from '@/lib/auth-guard'
import { readJson, productUpdateSchema } from '@/lib/validation'
import { prismaErrorResponse } from '@/lib/http-errors'

type Params = { params: { id: string } }

// GET /api/products/[id] — карточка товара (скрытые видны только админу)
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { category: true },
    })

    if (!product) {
      return NextResponse.json({ error: 'Товар не найден' }, { status: 404 })
    }

    if (!product.active || !product.displayOnSite) {
      const admin = await isAdminRequest(request)
      if (!admin) {
        return NextResponse.json({ error: 'Товар не найден' }, { status: 404 })
      }
    }

    return NextResponse.json({ data: product })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось получить товар')
  }
}

// PUT /api/products/[id] — обновление (только администратор)
export async function PUT(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  const parsed = await readJson(request, productUpdateSchema)
  if (!parsed.ok) return parsed.response

  try {
    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        ...(parsed.data.name !== undefined && { name: parsed.data.name }),
        ...(parsed.data.slug !== undefined && { slug: parsed.data.slug }),
        ...(parsed.data.description !== undefined && { description: parsed.data.description }),
        ...(parsed.data.price !== undefined && { price: parsed.data.price }),
        ...(parsed.data.imageUrl !== undefined && { imageUrl: parsed.data.imageUrl || null }),
        ...(parsed.data.categoryId !== undefined && { categoryId: parsed.data.categoryId || null }),
        ...(parsed.data.specifications !== undefined && {
          specifications: parsed.data.specifications,
        }),
        ...(parsed.data.featured !== undefined && { featured: parsed.data.featured }),
        ...(parsed.data.active !== undefined && { active: parsed.data.active }),
        ...(parsed.data.displayOnSite !== undefined && {
          displayOnSite: parsed.data.displayOnSite,
        }),
        ...(parsed.data.sortOrder !== undefined && { sortOrder: parsed.data.sortOrder }),
      },
    })

    await cacheInvalidate('products:')
    return NextResponse.json({ data: product })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось обновить товар')
  }
}

// DELETE /api/products/[id] — удаление (только администратор)
export async function DELETE(request: NextRequest, { params }: Params) {
  const gate = await requireAuth(request)
  if (gate.response) return gate.response

  try {
    await prisma.product.delete({ where: { id: params.id } })
    await cacheInvalidate('products:')
    return NextResponse.json({ success: true })
  } catch (error) {
    return prismaErrorResponse(error, 'Не удалось удалить товар')
  }
}
