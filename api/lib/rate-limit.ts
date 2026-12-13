/**
 * Простой ограничитель частоты запросов в памяти процесса.
 * Хватает для одного инстанса; при горизонтальном масштабировании
 * ключ стоит перенести в Redis (lib/db.ts умеет работать с ним).
 */

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()
let lastSweep = 0

function sweep(now: number) {
  // Чистим просроченные ключи не чаще раза в минуту
  if (now - lastSweep < 60_000) return
  lastSweep = now
  const expired: string[] = []
  buckets.forEach((bucket, key) => {
    if (bucket.resetAt <= now) expired.push(key)
  })
  expired.forEach((key) => buckets.delete(key))
}

export type RateLimitResult = {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  sweep(now)

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 }
  }

  bucket.count += 1
  const allowed = bucket.count <= limit
  return {
    allowed,
    remaining: Math.max(0, limit - bucket.count),
    retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  }
}
