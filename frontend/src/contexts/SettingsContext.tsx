'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { COMPANY, telHref, mailHref } from '@/lib/contacts'
import { API_URL } from '@/lib/seo'

export type SiteSettings = {
  siteName: string
  tagline: string
  phone: string
  email: string
  address: string
  hours: string
  telegram: string
  whatsapp: string
  vk: string
  deliveryText: string
  announcement: string
  stickerWarranty: string
  stickerDelivery: string
  stickerSupport: string
  stickerPickup: string
}

/** Значения по умолчанию — пока настройки не загрузились с API. */
const FALLBACK: SiteSettings = {
  siteName: COMPANY.name,
  tagline: 'Профессиональные гриндеры и ленточно-шлифовальные станки',
  phone: COMPANY.phoneDisplay,
  email: COMPANY.email,
  address: COMPANY.address,
  hours: COMPANY.hoursText,
  telegram: '',
  whatsapp: '',
  vk: '',
  deliveryText: '',
  announcement: '',
  stickerWarranty: 'Гарантия на работы',
  stickerDelivery: 'Доставка по России',
  stickerSupport: 'Приём заявок 24/7',
  stickerPickup: 'Самовывоз в Кирове',
}

type SettingsContextValue = {
  settings: SiteSettings
  /** Телефон в формате tel: (учитывает настройки из админки) */
  phoneHref: string
  /** Почта в формате mailto: */
  emailHref: string
  loaded: boolean
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: FALLBACK,
  phoneHref: COMPANY.phoneHref,
  emailHref: COMPANY.emailHref,
  loaded: false,
})

/**
 * Настройки сайта из админки (GET /api/settings).
 * Контакты подставляются в шапку, подвал, контакты и конструктор.
 */
export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let alive = true

    fetch(`${API_URL}/settings`)
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => {
        if (!alive || !json?.data) return
        const data = json.data as Partial<SiteSettings>
        setSettings({
          ...FALLBACK,
          ...Object.fromEntries(
            Object.entries(data).filter(([, value]) => typeof value === 'string' && value.trim() !== '')
          ),
        })
      })
      .catch(() => {
        /* API недоступен — остаются значения по умолчанию */
      })
      .finally(() => {
        if (alive) setLoaded(true)
      })

    return () => {
      alive = false
    }
  }, [])

  return (
    <SettingsContext.Provider
      value={{
        settings,
        phoneHref: telHref(settings.phone),
        emailHref: mailHref(settings.email),
        loaded,
      }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext)
}
