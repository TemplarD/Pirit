import { COMPANY } from '@/lib/contacts'

interface SchemaMarkupProps {
  type: 'LocalBusiness' | 'Product' | 'Service' | 'Review' | 'BreadcrumbList'
  data: Record<string, any>
}

export default function SchemaMarkup({ type, data }: SchemaMarkupProps) {
  const schemas: Record<string, Record<string, any>> = {
    LocalBusiness: {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: COMPANY.name,
      description: 'Продажа и профессиональный ремонт гриндеров и ленточно-шлифовальных станков',
      url: 'https://grindermaster.ru',
      telephone: COMPANY.phoneDisplay,
      email: COMPANY.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: COMPANY.street || undefined,
        addressLocality: COMPANY.city,
        addressRegion: 'Кировская область',
        postalCode: COMPANY.postalCode,
        addressCountry: COMPANY.country
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: '55.7204',
        longitude: '37.6694'
      },
      openingHours: [...COMPANY.hours],
      priceRange: '₽₽₽',
      paymentAccepted: ['Наличные', 'Безналичный расчет', 'Перевод'],
      currenciesAccepted: 'RUB',
      ...data
    },
    
    Product: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      brand: {
        '@type': 'Brand',
        name: 'ГриндерМастер'
      },
      ...data
    },
    
    Service: {
      '@context': 'https://schema.org',
      '@type': 'Service',
      provider: {
        '@type': 'Organization',
        name: 'ГриндерМастер'
      },
      ...data
    },
    
    Review: {
      '@context': 'https://schema.org',
      '@type': 'Review',
      itemReviewed: {
        '@type': 'Organization',
        name: 'ГриндерМастер'
      },
      ...data
    },
    
    BreadcrumbList: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      ...data
    }
  }

  const schema = schemas[type]
  
  if (!schema) {
    return null
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
