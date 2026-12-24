import type { Metadata } from 'next'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import ContactsPageWrapper from '@/components/wrappers/ContactsPageWrapper'
import { JsonLd, SITE_NAME, SITE_URL, fetchPageSeo, metadataFromDb } from '@/lib/seo'
import { COMPANY } from '@/lib/contacts'

export async function generateMetadata(): Promise<Metadata> {
  return metadataFromDb(await fetchPageSeo('contacts'), { title: `Контакты | ${SITE_NAME}`, description: 'Контактная информация компании ГриндерМастер: телефон, адрес, email, часы работы. Свяжитесь с нами для консультации.', path: '/contacts', keywords: ['контакты','телефон','адрес','часы работы'] })
}

export default function ContactsPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: `Контакты ${SITE_NAME}`,
      url: `${SITE_URL}/contacts`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: SITE_NAME,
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
      openingHours: [...COMPANY.hours],
    },
  ]

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <Header />
        <main className="pt-16">
          <ContactsPageWrapper />
        </main>
        <Footer />
      </div>
    </>
  )
}
