import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import RepairPageWrapper from '@/components/wrappers/RepairPageWrapper'
import { JsonLd, SITE_NAME, SITE_URL, fetchPageSeo, metadataFromDb } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return metadataFromDb(await fetchPageSeo('repair'), { title: `Ремонт оборудования | ${SITE_NAME}`, description: 'Профессиональный ремонт гриндеров и ленточно-шлифовальных станков. Диагностика, обслуживание, модернизация с гарантией.', path: '/repair', keywords: ['ремонт гриндера','сервисное обслуживание','диагностика станков'] })
}

export default function RepairPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ServicePage',
    name: `Ремонт оборудования | ${SITE_NAME}`,
    description: 'Ремонт и обслуживание гриндеров и ленточно-шлифовальных станков.',
    url: `${SITE_URL}/repair`,
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Header />
        <main className="pt-16">
          <RepairPageWrapper />
        </main>
        <Footer />
      </div>
    </>
  )
}
