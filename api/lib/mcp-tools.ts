import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from './db'
import { getSiteSettings, updateSiteSettings } from './settings'
import {
  productCreateSchema,
  productUpdateSchema,
  serviceUpdateSchema,
  settingsUpdateSchema,
  orderStatusUpdateSchema,
  requestStatusSchema,
} from './validation'

/**
 * Инструменты MCP-сервера: то, что удалённый агент может делать с сайтом.
 * Каждый инструмент — обычная функция с zod-валидацией входных данных.
 */
export type McpToolDefinition = {
  name: string
  description: string
  inputSchema: {
    type: 'object'
    properties: Record<string, unknown>
    required?: string[]
  }
  handler: (args: unknown) => Promise<unknown>
}

const str = (description: string) => ({ type: 'string', description })
const num = (description: string) => ({ type: 'number', description })
const bool = (description: string) => ({ type: 'boolean', description })

const idSchema = z.string().trim().min(1, 'Укажите id').max(64)
const limitSchema = z.coerce.number().int().min(1).max(100).optional()
const orderStatusEnum = z.enum(['NEW', 'PROCESSING', 'SHIPPED', 'COMPLETED', 'CANCELLED'])

function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input ?? {})
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'значение'}: ${issue.message}`)
      .join('; ')
    throw new Error(`Неверные параметры: ${details}`)
  }
  return result.data
}

const money = (value: unknown) => (value === null || value === undefined ? null : Number(value))

function productView(product: {
  id: string
  name: string
  slug: string
  price: unknown
  active: boolean
  displayOnSite: boolean
  featured: boolean
  sortOrder: number
  imageUrl: string | null
  createdAt: Date
  category?: { id: string; name: string } | null
}) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: money(product.price),
    category: product.category?.name ?? null,
    categoryId: product.category?.id ?? null,
    active: product.active,
    displayOnSite: product.displayOnSite,
    featured: product.featured,
    sortOrder: product.sortOrder,
    imageUrl: product.imageUrl,
    createdAt: product.createdAt,
  }
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: 'site_overview',
    description: 'Сводка по сайту: количество товаров, услуг, категорий; заявки и заказы по статусам; новые за 7 дней.',
    inputSchema: { type: 'object', properties: {} },
    handler: async () => {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

      const [
        productsTotal,
        productsPublished,
        servicesTotal,
        categoriesTotal,
        requestsTotal,
        requestsNew,
        requestsWeek,
        ordersTotal,
        ordersNew,
        ordersWeek,
        requestsByStatus,
        ordersByStatus,
      ] = await Promise.all([
        prisma.product.count(),
        prisma.product.count({ where: { active: true, displayOnSite: true } }),
        prisma.service.count(),
        prisma.category.count(),
        prisma.request.count(),
        prisma.request.count({ where: { status: 'NEW' } }),
        prisma.request.count({ where: { createdAt: { gte: weekAgo } } }),
        prisma.order.count(),
        prisma.order.count({ where: { status: 'NEW' } }),
        prisma.order.count({ where: { createdAt: { gte: weekAgo } } }),
        prisma.request.groupBy({ by: ['status'], _count: { _all: true } }),
        prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
      ])

      return {
        products: { total: productsTotal, published: productsPublished },
        services: { total: servicesTotal },
        categories: { total: categoriesTotal },
        requests: {
          total: requestsTotal,
          new: requestsNew,
          last7Days: requestsWeek,
          byStatus: Object.fromEntries(requestsByStatus.map((row) => [row.status, row._count._all])),
        },
        orders: {
          total: ordersTotal,
          new: ordersNew,
          last7Days: ordersWeek,
          byStatus: Object.fromEntries(ordersByStatus.map((row) => [row.status, row._count._all])),
        },
      }
    },
  },

  {
    name: 'settings_get',
    description: 'Текущие настройки сайта: название, контакты, соцсети, объявление, плашки, включён ли MCP.',
    inputSchema: { type: 'object', properties: {} },
    handler: async () => getSiteSettings(),
  },

  {
    name: 'settings_update',
    description:
      'Обновить настройки сайта (частично): siteName, tagline, phone, email, address, hours, telegram, whatsapp, vk, ' +
      'deliveryText, announcement, stickerWarranty, stickerDelivery, stickerSupport, stickerPickup, mcpEnabled.',
    inputSchema: {
      type: 'object',
      properties: {
        siteName: str('Название сайта'),
        tagline: str('Слоган'),
        phone: str('Телефон'),
        email: str('Email'),
        address: str('Адрес'),
        hours: str('Часы работы'),
        telegram: str('Ссылка на Telegram'),
        whatsapp: str('Ссылка на WhatsApp'),
        vk: str('Ссылка на ВКонтакте'),
        deliveryText: str('Текст о доставке и оплате'),
        announcement: str('Объявление-плашка на сайте (пусто — скрыть)'),
        stickerWarranty: str('Плашка 1 (гарантия)'),
        stickerDelivery: str('Плашка 2 (доставка)'),
        stickerSupport: str('Плашка 3 (поддержка)'),
        stickerPickup: str('Плашка 4 (самовывоз)'),
        mcpEnabled: bool('Включён ли MCP-сервер'),
      },
    },
    handler: async (args) => {
      const data = parse(settingsUpdateSchema, args)
      if (Object.keys(data).length === 0) throw new Error('Не передано ни одного поля для обновления')
      return updateSiteSettings(data)
    },
  },

  {
    name: 'products_list',
    description: 'Список товаров каталога (id, название, slug, цена, категория, активность). Поиск по подстроке в названии.',
    inputSchema: {
      type: 'object',
      properties: {
        search: str('Подстрока названия'),
        limit: num('Сколько товаров вернуть (1–100, по умолчанию 50)'),
        publishedOnly: bool('Только опубликованные (active и displayOnSite)'),
      },
    },
    handler: async (args) => {
      const { search, limit, publishedOnly } = parse(
        z.object({ search: z.string().trim().max(120).optional(), limit: limitSchema, publishedOnly: z.boolean().optional() }),
        args
      )
      const rows = await prisma.product.findMany({
        where: {
          ...(search && { name: { contains: search, mode: 'insensitive' as const } }),
          ...(publishedOnly && { active: true, displayOnSite: true }),
        },
        include: { category: { select: { id: true, name: true } } },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        take: limit ?? 50,
      })
      return { count: rows.length, items: rows.map(productView) }
    },
  },

  {
    name: 'products_get',
    description: 'Товар целиком по id: описание, характеристики, категория, цена.',
    inputSchema: { type: 'object', properties: { id: str('id товара') }, required: ['id'] },
    handler: async (args) => {
      const { id } = parse(z.object({ id: idSchema }), args)
      const product = await prisma.product.findUnique({
        where: { id },
        include: { category: { select: { id: true, name: true } } },
      })
      if (!product) throw new Error(`Товар ${id} не найден`)
      return {
        ...productView(product),
        description: product.description,
        specifications: product.specifications,
      }
    },
  },

  {
    name: 'products_create',
    description: 'Создать товар: name, slug, price обязательны; description, categoryId, imageUrl, featured, active, displayOnSite, sortOrder — по желанию.',
    inputSchema: {
      type: 'object',
      properties: {
        name: str('Название'),
        slug: str('URL-идентификатор (латиницей, через дефис)'),
        price: num('Цена в рублях'),
        description: str('Описание (можно HTML)'),
        categoryId: str('id категории'),
        imageUrl: str('URL картинки или /uploads/...'),
        featured: bool('Рекомендуемый'),
        active: bool('Активен'),
        displayOnSite: bool('Показывать на сайте'),
        sortOrder: num('Порядок сортировки'),
      },
      required: ['name', 'slug', 'price'],
    },
    handler: async (args) => {
      const data = parse(productCreateSchema, args)
      const product = await prisma.product.create({
        data: data as Prisma.ProductUncheckedCreateInput,
      })
      return productView(product)
    },
  },

  {
    name: 'products_update',
    description: 'Изменить товар по id (любые поля из products_create).',
    inputSchema: {
      type: 'object',
      properties: {
        id: str('id товара'),
        name: str('Название'),
        slug: str('URL-идентификатор'),
        price: num('Цена'),
        description: str('Описание'),
        categoryId: str('id категории'),
        imageUrl: str('URL картинки'),
        featured: bool('Рекомендуемый'),
        active: bool('Активен'),
        displayOnSite: bool('Показывать на сайте'),
        sortOrder: num('Порядок сортировки'),
      },
      required: ['id'],
    },
    handler: async (args) => {
      const { id, ...patch } = parse(productUpdateSchema.extend({ id: idSchema }), args)
      if (Object.keys(patch).length === 0) throw new Error('Не передано ни одного поля для обновления')
      const product = await prisma.product.update({
        where: { id },
        data: patch as Prisma.ProductUncheckedUpdateInput,
      })
      return productView(product)
    },
  },

  {
    name: 'products_delete',
    description: 'Удалить товар по id (позиции в заказах сохранят снимок названия и цены).',
    inputSchema: { type: 'object', properties: { id: str('id товара') }, required: ['id'] },
    handler: async (args) => {
      const { id } = parse(z.object({ id: idSchema }), args)
      await prisma.product.delete({ where: { id } })
      return { deleted: id }
    },
  },

  {
    name: 'categories_list',
    description: 'Категории каталога с числом товаров.',
    inputSchema: { type: 'object', properties: {} },
    handler: async () => {
      const rows = await prisma.category.findMany({
        include: { _count: { select: { products: true } } },
        orderBy: { name: 'asc' },
      })
      return rows.map((row) => ({ id: row.id, name: row.name, slug: row.slug, products: row._count.products }))
    },
  },

  {
    name: 'services_list',
    description: 'Услуги ремонта (id, название, slug, цена, категория, длительность, активность).',
    inputSchema: { type: 'object', properties: { limit: num('Сколько вернуть (1–100)') } },
    handler: async (args) => {
      const { limit } = parse(z.object({ limit: limitSchema }), args)
      const rows = await prisma.service.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        take: limit ?? 100,
      })
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        price: row.price,
        category: row.category,
        duration: row.duration,
        warranty: row.warranty,
        featured: row.featured,
        active: row.active,
        displayOnSite: row.displayOnSite,
      }))
    },
  },

  {
    name: 'services_update',
    description: 'Изменить услугу по id: name, slug, description, price, category, duration, warranty, featured, active, displayOnSite, sortOrder.',
    inputSchema: {
      type: 'object',
      properties: {
        id: str('id услуги'),
        name: str('Название'),
        slug: str('URL-идентификатор'),
        description: str('Описание'),
        price: str('Цена (текстом, например «от 3 000 ₽»)'),
        category: str('Категория: diagnostics | repair | maintenance | consultation'),
        duration: str('Длительность'),
        warranty: bool('Гарантия'),
        featured: bool('Рекомендуемая'),
        active: bool('Активна'),
        displayOnSite: bool('Показывать на сайте'),
        sortOrder: num('Порядок сортировки'),
      },
      required: ['id'],
    },
    handler: async (args) => {
      const { id, ...patch } = parse(serviceUpdateSchema.extend({ id: idSchema }), args)
      if (Object.keys(patch).length === 0) throw new Error('Не передано ни одного поля для обновления')
      const service = await prisma.service.update({ where: { id }, data: patch })
      return { id: service.id, name: service.name, price: service.price, active: service.active }
    },
  },

  {
    name: 'orders_list',
    description: 'Заказы из корзины: номер, клиент, телефон, сумма, статус, состав. Фильтр по статусу и лимит.',
    inputSchema: {
      type: 'object',
      properties: {
        status: str('NEW | PROCESSING | SHIPPED | COMPLETED | CANCELLED'),
        limit: num('Сколько вернуть (1–100, по умолчанию 20)'),
      },
    },
    handler: async (args) => {
      const { status, limit } = parse(z.object({ status: orderStatusEnum.optional(), limit: limitSchema }), args)
      const rows = await prisma.order.findMany({
        where: status ? { status } : undefined,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        take: limit ?? 20,
      })
      return rows.map((order) => ({
        id: order.id,
        number: order.number,
        customerName: order.customerName,
        phone: order.phone,
        email: order.email,
        comment: order.comment,
        total: money(order.total),
        status: order.status,
        source: order.source,
        createdAt: order.createdAt,
        items: order.items.map((item) => ({
          name: item.name,
          price: money(item.price),
          quantity: item.quantity,
        })),
      }))
    },
  },

  {
    name: 'orders_get',
    description: 'Заказ целиком по id или номеру.',
    inputSchema: {
      type: 'object',
      properties: { id: str('id заказа'), number: num('Номер заказа') },
    },
    handler: async (args) => {
      const { id, number } = parse(z.object({ id: idSchema.optional(), number: z.number().int().positive().optional() }), args)
      if (!id && !number) throw new Error('Укажите id или number')
      const order = await prisma.order.findFirst({
        where: id ? { id } : { number },
        include: { items: { include: { product: { select: { id: true, name: true, slug: true } } } } },
      })
      if (!order) throw new Error('Заказ не найден')
      return {
        ...order,
        total: money(order.total),
        items: order.items.map((item) => ({ ...item, price: money(item.price) })),
      }
    },
  },

  {
    name: 'orders_update_status',
    description: 'Сменить статус заказа (NEW | PROCESSING | SHIPPED | COMPLETED | CANCELLED) и при желании комментарий.',
    inputSchema: {
      type: 'object',
      properties: {
        id: str('id заказа'),
        status: str('Новый статус'),
        comment: str('Комментарий менеджера'),
      },
      required: ['id', 'status'],
    },
    handler: async (args) => {
      const { id, ...rest } = parse(orderStatusUpdateSchema.extend({ id: idSchema }), args)
      const order = await prisma.order.update({
        where: { id },
        data: { status: rest.status, ...(rest.comment !== undefined && { comment: rest.comment }) },
      })
      return { id: order.id, number: order.number, status: order.status }
    },
  },

  {
    name: 'requests_list',
    description: 'Заявки с форм сайта и конструктора: имя, телефон, тип, сообщение, статус.',
    inputSchema: {
      type: 'object',
      properties: {
        status: str('NEW | PROCESSING | COMPLETED | CANCELLED'),
        type: str('PRODUCT | SERVICE'),
        limit: num('Сколько вернуть (1–100, по умолчанию 20)'),
      },
    },
    handler: async (args) => {
      const { status, type, limit } = parse(
        z.object({
          status: z.enum(['NEW', 'PROCESSING', 'COMPLETED', 'CANCELLED']).optional(),
          type: z.enum(['PRODUCT', 'SERVICE']).optional(),
          limit: limitSchema,
        }),
        args
      )
      const rows = await prisma.request.findMany({
        where: {
          ...(status && { status }),
          ...(type && { type }),
        },
        orderBy: { createdAt: 'desc' },
        take: limit ?? 20,
      })
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        phone: row.phone,
        email: row.email,
        type: row.type,
        message: row.message,
        status: row.status,
        productId: row.productId,
        serviceId: row.serviceId,
        createdAt: row.createdAt,
      }))
    },
  },

  {
    name: 'requests_update_status',
    description: 'Сменить статус заявки (NEW | PROCESSING | COMPLETED | CANCELLED).',
    inputSchema: {
      type: 'object',
      properties: { id: str('id заявки'), status: str('Новый статус') },
      required: ['id', 'status'],
    },
    handler: async (args) => {
      const { id, status } = parse(requestStatusSchema.extend({ id: idSchema }), args)
      const request = await prisma.request.update({ where: { id }, data: { status } })
      return { id: request.id, status: request.status }
    },
  },

  {
    name: 'navigation_list',
    description: 'Пункты навигации сайта (меню шапки и подвала).',
    inputSchema: { type: 'object', properties: {} },
    handler: async () => {
      const rows = await prisma.navigationItem.findMany({ orderBy: [{ order: 'asc' }] })
      return rows.map((row) => ({
        id: row.id,
        type: row.type,
        label: row.label,
        url: row.url,
        order: row.order,
        active: row.active,
      }))
    },
  },

  {
    name: 'seo_list',
    description: 'SEO-настройки страниц (title, description, keywords, canonical, OG).',
    inputSchema: { type: 'object', properties: {} },
    handler: async () => {
      const rows = await prisma.seoSettings.findMany({ orderBy: { page: 'asc' } })
      return rows.map((row) => ({
        page: row.page,
        title: row.title,
        description: row.description,
        keywords: row.keywords,
        active: row.active,
      }))
    },
  },

  {
    name: 'system_health',
    description: 'Состояние сервиса: доступность БД, аптайм процесса, версия.',
    inputSchema: { type: 'object', properties: {} },
    handler: async () => {
      let database: 'ok' | 'error' = 'ok'
      try {
        await prisma.$queryRaw`SELECT 1`
      } catch {
        database = 'error'
      }
      return {
        status: database === 'ok' ? 'ok' : 'degraded',
        database,
        uptimeSeconds: Math.round(process.uptime()),
        version: process.env.npm_package_version || '1.0.0',
        timestamp: new Date().toISOString(),
      }
    },
  },
]

export function findMcpTool(name: string): McpToolDefinition | undefined {
  return MCP_TOOLS.find((tool) => tool.name === name)
}
