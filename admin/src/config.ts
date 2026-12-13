/**
 * Единая точка настройки адресов API для админки.
 * Значение берётся из VITE_API_URL на этапе сборки, иначе — локальный порт API.
 */
const viteEnv = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env ||
  {}) as Record<string, string | undefined>

export const API_BASE: string = (viteEnv.VITE_API_URL || 'http://localhost:3004').replace(/\/$/, '')

export const API_ROOT = `${API_BASE}/api`

export const AUTH_TOKEN_KEY = 'admin_token'
export const AUTH_USER_KEY = 'admin_user'

export function getToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY)
  } catch {
    return null
  }
}
