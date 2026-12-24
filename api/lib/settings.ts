import { prisma } from './db'

/**
 * Настройки сайта по умолчанию — используются, пока запись ещё не создана в админке.
 * Значения должны совпадать с дефолтами фронтенда (SettingsContext).
 */
export const SETTINGS_DEFAULTS = {
  id: 'singleton',
  siteName: 'ГриндерМастер',
  tagline: 'Профессиональные гриндеры и ленточно-шлифовальные станки',
  phone: '+7 (495) 123-45-67',
  email: 'info@grindermaster.ru',
  address: '610000, Киров',
  hours: 'Пн–Пт 9:00–18:00, Сб 10:00–16:00',
  telegram: '',
  whatsapp: '',
  vk: '',
  deliveryText: '',
  announcement: '',
  stickerWarranty: 'Гарантия на работы',
  stickerDelivery: 'Доставка по России',
  stickerSupport: 'Приём заявок 24/7',
  stickerPickup: 'Самовывоз в Кирове',
  mcpEnabled: true,
  updatedAt: null as Date | null,
}

export type SiteSettingsData = typeof SETTINGS_DEFAULTS

/** Текущие настройки: запись из БД поверх дефолтов (null в БД — «не задано» → дефолт). */
export async function getSiteSettings(): Promise<SiteSettingsData> {
  const row = await prisma.siteSettings.findUnique({ where: { id: 'singleton' } })
  if (!row) return SETTINGS_DEFAULTS

  const defined = Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null))
  return { ...SETTINGS_DEFAULTS, ...defined } as SiteSettingsData
}

/** Сохранить настройки (частичное обновление). */
export async function updateSiteSettings(patch: Partial<SiteSettingsData>) {
  const { id: _id, updatedAt: _updatedAt, ...data } = patch
  return prisma.siteSettings.upsert({
    where: { id: 'singleton' },
    update: { ...data },
    create: { id: 'singleton', ...data },
  })
}
