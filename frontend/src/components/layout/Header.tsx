'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'
import { useSettings } from '@/contexts/SettingsContext';
import ThemeToggle from '@/components/ui/ThemeToggle'
import LanguageToggle from '@/components/ui/LanguageToggle'

function HeaderContent() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { t } = useLanguage()
  const { settings, phoneHref } = useSettings()
  const pathname = usePathname()

  const navigation = [
    { name: t('nav.sales'), href: '/sales' },
    { name: t('nav.repair'), href: '/repair' },
    { name: t('nav.constructor'), href: '/constructor' },
    { name: t('nav.contacts'), href: '/contacts' }
  ]

  const isActive = (href: string) =>
    pathname === href || (pathname?.startsWith(href + '/') ?? false)

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md z-50 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Логотип */}
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 dark:bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">ГМ</span>
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white whitespace-nowrap">{t('home.title')}</span>
          </Link>

          {/* Desktop навигация (с 1024px, чтобы не тесниться на планшетах) */}
          <nav className="hidden lg:flex items-center gap-8">
            {navigation.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 font-medium transition-colors ${
                    active
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400'
                  }`}
                >
                  {item.name}
                  {active && (
                    <span className="absolute -bottom-2.5 left-0 right-0 h-0.5 rounded bg-primary-600 dark:bg-primary-400" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Правая часть */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Телефон — только на широких экранах, ниже он есть в меню */}
            <a
              href={phoneHref}
              className="hidden xl:inline-block whitespace-nowrap text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              {settings.phone}
            </a>

            {/* Переключатели */}
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile меню */}
          <button
            type="button"
            className="lg:hidden p-2 -mr-2"
            aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <div className="w-6 h-6 flex flex-col justify-center space-y-1">
              <div className={`w-full h-0.5 bg-gray-700 dark:bg-gray-300 transition-transform ${isMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
              <div className={`w-full h-0.5 bg-gray-700 dark:bg-gray-300 transition-opacity ${isMenuOpen ? 'opacity-0' : ''}`} />
              <div className={`w-full h-0.5 bg-gray-700 dark:bg-gray-300 transition-transform ${isMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
            </div>
          </button>
        </div>

        {/* Mobile меню */}
        <motion.div
          className="lg:hidden overflow-hidden"
          initial={false}
          animate={isMenuOpen ? 'open' : 'closed'}
          variants={{
            open: { opacity: 1, height: 'auto' },
            closed: { opacity: 0, height: 0 }
          }}
          transition={{ duration: 0.3 }}
        >
          <div className="py-4 space-y-2">
            {navigation.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`block rounded-lg px-3 py-2 font-medium transition-colors ${
                    active
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-primary-600 dark:hover:text-primary-400'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              )
            })}

            <a
              href={phoneHref}
              className="block whitespace-nowrap text-primary-600 dark:text-primary-400 font-semibold hover:text-primary-700 dark:hover:text-primary-300 transition-colors px-3 py-2"
            >
              {settings.phone}
            </a>

            {/* Переключатели в мобильном меню */}
            <div className="flex items-center gap-4 px-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>
        </motion.div>
      </div>
    </header>
  )
}

export default function Header() {
  return (
    <div suppressHydrationWarning>
      <HeaderContent />
    </div>
  )
}
