import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import SalesPageWrapper from '@/components/wrappers/SalesPageWrapper'
import { JsonLd, SITE_NAME, SITE_URL, fetchPageSeo, metadataFromDb } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return metadataFromDb(await fetchPageSeo('sales'), { title: `Продажа гриндеров | ${SITE_NAME}`, description: 'Каталог гриндеров и ленточно-шлифовальных станков. Профессиональное оборудование для обработки металла с доставкой по России.', path: '/sales', keywords: ['купить гриндер','продажа гриндеров','ленточно-шлифовальный станок'] })
}

export default function SalesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Продажа гриндеров | ${SITE_NAME}`,
    description: 'Каталог гриндеров и ленточно-шлифовальных станков.',
    url: `${SITE_URL}/sales`,
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Header />
        <main className="pt-16">
          <SalesPageWrapper />
        </main>
        <Footer />
      </div>
    </>
  )
}
