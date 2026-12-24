'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

/** Сохранённый выбор пользователя (cookie → localStorage) или null. */
function readSavedTheme(): Theme | null {
  try {
    const match = document.cookie.match(/(?:^|; )theme=(dark|light)/)
    if (match) return match[1] as Theme
    const stored = localStorage.getItem('theme')
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    /* ignore */
  }
  return null
}

/** Применяет тему к <html>: класс для Tailwind и color-scheme для нативных контролов. */
function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

export function ThemeProvider({
  children,
  initialTheme,
}: {
  children: React.ReactNode
  /** Тема из cookie, определённая на сервере (если пользователь уже выбирал) */
  initialTheme?: Theme
}) {
  const [theme, setThemeState] = useState<Theme>(initialTheme ?? 'light')

  // В браузере сверяемся с тем, что реально применил скрипт из <head>
  // (он учитывает localStorage и системную prefers-color-scheme)
  useEffect(() => {
    const applied: Theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    setThemeState(applied)
    document.documentElement.style.colorScheme = applied
  }, [])

  const setTheme = useCallback((next: Theme) => {
    applyTheme(next)
    setThemeState(next)
    try {
      document.cookie = `theme=${next}; path=/; max-age=31536000; SameSite=Lax`
      localStorage.setItem('theme', next)
    } catch {
      /* ignore */
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }, [theme, setTheme])

  // Пока пользователь не выбрал тему сам — следим за системной (в т.ч. старые Safari)
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => {
      if (readSavedTheme()) return
      const next: Theme = event.matches ? 'dark' : 'light'
      applyTheme(next)
      setThemeState(next)
    }

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    }
    media.addListener?.(onChange)
    return () => media.removeListener?.(onChange)
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>{children}</ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
