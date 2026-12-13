/**
 * Кэш ответов API в памяти процесса.
 * Осознанно без Redis: кэш не должен ронять запросы, если Redis недоступен,
 * а на одном инстансе памяти достаточно. При масштабировании — заменить адаптер.
 */

type Entry = { value: unknown; expiresAt: number }

const store = new Map<string, Entry>()
const MAX_ENTRIES = 500
let lastSweep = 0

function sweep(now: number) {
  if (now - lastSweep < 30_000 && store.size < MAX_ENTRIES) return
  lastSweep = now
  store.forEach((entry, key) => {
    if (entry.expiresAt <= now) store.delete(key)
  })
  // Если всё ещё переполнен — удаляем самые старые
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value
    if (!oldest) break
    store.delete(oldest)
  }
}

export async function cacheGet<T = unknown>(key: string): Promise<T | null> {
  const entry = store.get(key)
  if (!entry) return null
  if (entry.expiresAt <= Date.now()) {
    store.delete(key)
    return null
  }
  return entry.value as T
}

export async function cacheSet(key: string, value: unknown, ttlSeconds: number = 300): Promise<void> {
  sweep(Date.now())
  store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 })
}

/** Удаляет все записи с указанным префиксом ключа. */
export async function cacheInvalidate(prefix: string): Promise<void> {
  const keys: string[] = []
  store.forEach((_entry, key) => {
    if (key.startsWith(prefix)) keys.push(key)
  })
  keys.forEach((key) => store.delete(key))
}
