'use client'

import { useEffect, useState } from 'react'
import { useSettings } from '@/contexts/SettingsContext'

const STORAGE_KEY = 'perit_announcement_dismissed'

/**
 * Плашка с объявлением из настроек сайта (админка → Настройки).
 * Закрывается крестиком и больше не показывается, пока текст не изменят.
 */
export default function AnnouncementBanner() {
  const { settings } = useSettings()
  // До гидрации считаем закрытой, чтобы не было мигания на серверном рендере
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    if (!settings.announcement) return
    let saved = ''
    try {
      saved = localStorage.getItem(STORAGE_KEY) || ''
    } catch {
      /* localStorage недоступен — показываем */
    }
    setDismissed(saved === settings.announcement)
  }, [settings.announcement])

  if (!settings.announcement || dismissed) return null

  const close = () => {
    try {
      localStorage.setItem(STORAGE_KEY, settings.announcement)
    } catch {
      /* ignore */
    }
    setDismissed(true)
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-20 sm:right-auto sm:max-w-md z-[60]"
    >
      <div className="flex items-start gap-3 rounded-xl bg-gray-900 text-white dark:bg-gray-800 dark:text-gray-50 ring-1 ring-white/10 shadow-2xl px-4 py-3">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-0.5 h-5 w-5 shrink-0 text-primary-400"
        >
          <path d="M3 11v2a1 1 0 0 0 1 1h2l4 3V7L6 10H4a1 1 0 0 0-1 1Z" />
          <path d="M14 8.5a4.5 4.5 0 0 1 0 7" />
          <path d="M17 6a8 8 0 0 1 0 12" />
        </svg>

        <p className="flex-1 text-sm leading-snug whitespace-pre-line">{settings.announcement}</p>

        <button
          type="button"
          onClick={close}
          aria-label="Закрыть объявление"
          className="-mr-1.5 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-300 hover:text-white hover:bg-white/10 dark:text-gray-300 dark:hover:text-white transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>
  )
}
