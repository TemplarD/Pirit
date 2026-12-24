import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import HomePageContent from '@/components/HomePageContent'
import { JsonLd, SITE_NAME, SITE_URL, fetchPageSeo, metadataFromDb } from '@/lib/seo'
import { COMPANY } from '@/lib/contacts'

export async function generateMetadata(): Promise<Metadata> {
  return metadataFromDb(await fetchPageSeo('home'), { title: `${SITE_NAME} — профессиональные гриндеры и услуги ремонта`, description: 'Продажа и профессиональный ремонт гриндеров и ленточно-шлифовальных станков. Гарантия качества, сервисный центр, доставка по России.', path: '/', keywords: ['гриндер','ленточно-шлифовальный станок','ремонт гриндера','купить гриндер','шлифовальный станок'] })
}

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: SITE_NAME,
    description: 'Продажа и профессиональный ремонт гриндеров и ленточно-шлифовальных станков',
    url: SITE_URL,
    telephone: COMPANY.phoneDisplay,
    email: COMPANY.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: COMPANY.street || undefined,
      addressLocality: COMPANY.city,
      postalCode: COMPANY.postalCode,
      addressCountry: 'RU',
    },
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Header />
        <main className="pt-16">
          <HomePageContent />
        </main>
        <Footer />
      </div>
    </>
  )
}
