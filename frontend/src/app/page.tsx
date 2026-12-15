import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Preloader from '@/components/ui/Preloader'
import HomePageWrapper from '@/components/wrappers/HomePageWrapper'
import { JsonLd, SITE_NAME, SITE_URL, fetchPageSeo, metadataFromDb } from '@/lib/seo'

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
    telephone: '+7-495-123-4567',
    email: 'info@grindermaster.ru',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Промышленная ул., 15',
      addressLocality: 'Москва',
      postalCode: '115088',
      addressCountry: 'RU',
    },
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <Preloader />
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Header />
        <main className="pt-16">
          <HomePageWrapper />
        </main>
        <Footer />
      </div>
    </>
  )
}
