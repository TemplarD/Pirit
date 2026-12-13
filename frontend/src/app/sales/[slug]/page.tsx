import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { buildMetadata, JsonLd, absoluteImage, SITE_NAME, SITE_URL } from '@/lib/seo'
import { fetchProductBySlug, formatPrice, truncate } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

type Params = { params: { slug: string } }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = await fetchProductBySlug(params.slug)
  if (!product) {
    return buildMetadata({
      title: `Товар не найден | ${SITE_NAME}`,
      path: `/sales/${params.slug}`,
      noindex: true,
    })
  }

  return buildMetadata({
    title: `${product.name} — купить | ${SITE_NAME}`,
    description: truncate(product.description || `Купить ${product.name} с доставкой по России.`),
    path: `/sales/${product.slug}`,
    keywords: [product.name, 'купить гриндер', 'гриндер цена'],
    image: product.imageUrl,
  })
}

export default async function ProductPage({ params }: Params) {
  const product = await fetchProductBySlug(params.slug)
  if (!product) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: truncate(product.description, 500),
    sku: product.id,
    brand: { '@type': 'Brand', name: SITE_NAME },
    ...(product.imageUrl ? { image: absoluteImage(product.imageUrl) } : {}),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'RUB',
      price: String(product.price),
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/sales/${product.slug}`,
    },
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Header />
        <main className="pt-16">
          <div className="container mx-auto px-4 py-12">
            <nav className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              <Link href="/" className="hover:text-primary-600">Главная</Link>
              <span className="mx-2">/</span>
              <Link href="/sales" className="hover:text-primary-600">Продажа</Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900 dark:text-white">{product.name}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl aspect-[4/3] flex items-center justify-center overflow-hidden">
                {product.imageUrl ? (
                  <Image
                    src={absoluteImage(product.imageUrl)}
                    alt={product.name}
                    width={800}
                    height={600}
                    className="object-cover w-full h-full"
                    priority
                  />
                ) : (
                  <span className="text-gray-400">Фото скоро появится</span>
                )}
              </div>

              <div>
                {product.category && (
                  <div className="inline-block px-3 py-1 rounded-full text-sm bg-primary-50 text-primary-700 dark:bg-gray-800 dark:text-primary-300 mb-4">
                    {product.category.name}
                  </div>
                )}
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                  {product.name}
                </h1>
                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 mb-6">
                  {formatPrice(product.price)}
                </p>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-8 whitespace-pre-line">
                  {product.description}
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/sales#order-form"
                    className="px-6 py-3 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
                  >
                    Оставить заявку
                  </Link>
                  <Link
                    href="/sales"
                    className="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Все товары
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}
