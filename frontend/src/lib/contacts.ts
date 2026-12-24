/**
 * Единый источник контактных данных компании.
 * Используется в шапке/футере/страницах и в JSON-LD, чтобы не дублировать
 * телефон и адрес по десятку файлов.
 * Живые значения приходят из админки (/api/settings, см. SettingsContext).
 */
export const COMPANY = {
  name: 'ГриндерМастер',
  phoneDisplay: '+7 (495) 123-45-67',
  phoneHref: 'tel:+74951234567',
  email: 'info@grindermaster.ru',
  emailHref: 'mailto:info@grindermaster.ru',
  street: 'Промышленная ул., 15',
  city: 'Москва',
  postalCode: '115088',
  country: 'RU',
  address: '115088, Москва, Промышленная ул., 15',
  hoursText: 'Пн–Пт 9:00–18:00, Сб 10:00–16:00',
  hours: ['Mo-Fr 09:00-18:00', 'Sa 10:00-16:00'],
} as const

/** Телефон → ссылка tel: (оставляет только цифры и ведущий +). */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/** Почта → ссылка mailto:. */
export function mailHref(email: string): string {
  return `mailto:${email}`
}
