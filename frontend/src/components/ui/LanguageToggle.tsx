'use client'

import { useLanguage } from '@/contexts/LanguageContext'

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="inline-flex h-9 items-center space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
      <button
        type="button"
        onClick={() => setLanguage('ru')}
        aria-label="Русский"
        aria-pressed={language === 'ru'}
        className={`h-7 px-3 rounded-md text-sm font-medium transition-colors ${
          language === 'ru'
            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        RU
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-label="English"
        aria-pressed={language === 'en'}
        className={`h-7 px-3 rounded-md text-sm font-medium transition-colors ${
          language === 'en'
            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        EN
      </button>
    </div>
  )
}
