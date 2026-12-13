import type { Metadata } from 'next'
import React from 'react'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://grindermaster.ru').replace(/\/$/, '')

/** Базовый адрес API (используется и на сервере, и в браузере). */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3004/api').replace(/\/$/, '')

export const SITE_NAME = 'ГриндерМастер'
export const DEFAULT_DESCRIPTION =
  'Продажа и профессиональный ремонт гриндеров и ленточно-шлифовальных станков. Гарантия качества, сервисный центр, доставка по России.'

type SeoInput = {
  title: string
  description?: string
  path?: string
  keywords?: string[]
  image?: string | null
  noindex?: boolean
}

/** Приводит относительный URL картинки к абсолютному (для Open Graph). */
export function absoluteImage(image?: string | null): string {
  if (!image) return `${SITE_URL}/images/og-default.jpg`
  if (image.startsWith('http')) return image
  if (image.startsWith('/uploads/')) {
    return `${API_URL.replace(/\/api$/, '')}${image}`
  }
  return `${SITE_URL}${image}`
}

/** Собирает Metadata для страницы (App Router: next/head больше не используется). */
export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  keywords,
  image,
  noindex = false,
}: SeoInput): Metadata {
  const url = `${SITE_URL}${path}`
  const ogImage = absoluteImage(image)

  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'ru_RU',
      url,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
  }
}

/** JSON-LD разметка Schema.org. */
export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  const items = Array.isArray(data) ? data : [data]
  return (
    <>
      {items.map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
    </>
  )
}
