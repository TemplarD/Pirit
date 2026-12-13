import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { buildMetadata, JsonLd, SITE_NAME, SITE_URL } from '@/lib/seo'
import { fetchServiceBySlug, truncate } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

type Params = { params: { slug: string } }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const service = await fetchServiceBySlug(params.slug)
  if (!service) {
    return buildMetadata({
      title: `Услуга не найдена | ${SITE_NAME}`,
      path: `/repair/${params.slug}`,
      noindex: true,
    })
  }

  return buildMetadata({
    title: `${service.name} — ремонт гриндеров | ${SITE_NAME}`,
    description: truncate(service.description || `${service.name}: диагностика и ремонт с гарантией.`),
    path: `/repair/${service.slug}`,
    keywords: [service.name, 'ремонт гриндера', 'сервис гриндеров'],
  })
}

export default async function ServicePage({ params }: Params) {
  const service = await fetchServiceBySlug(params.slug)
  if (!service) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: truncate(service.description, 500),
    serviceType: 'Ремонт и обслуживание гриндеров',
    provider: {
      '@type': 'LocalBusiness',
      name: SITE_NAME,
      url: SITE_URL,
    },
    areaServed: 'RU',
    url: `${SITE_URL}/repair/${service.slug}`,
    ...(service.price ? { offers: { '@type': 'Offer', priceCurrency: 'RUB', price: service.price } } : {}),
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Header />
        <main className="pt-16">
          <div className="container mx-auto px-4 py-12 max-w-3xl">
            <nav className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              <Link href="/" className="hover:text-primary-600">Главная</Link>
              <span className="mx-2">/</span>
              <Link href="/repair" className="hover:text-primary-600">Ремонт</Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900 dark:text-white">{service.name}</span>
            </nav>

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {service.name}
            </h1>
            <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-6">
              {service.price}
            </p>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-8 whitespace-pre-line">
              {service.description}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 text-sm">
              {service.duration && (
                <div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-4">
                  <dt className="text-gray-500 dark:text-gray-400">Срок выполнения</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white">{service.duration}</dd>
                </div>
              )}
              <div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-4">
                <dt className="text-gray-500 dark:text-gray-400">Гарантия на работы</dt>
                <dd className="font-semibold text-gray-900 dark:text-white">
                  {service.warranty ? 'Да' : 'Уточняйте у менеджера'}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/repair#order-form"
                className="px-6 py-3 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
              >
                Записаться на ремонт
              </Link>
              <Link
                href="/repair"
                className="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Все услуги
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}
