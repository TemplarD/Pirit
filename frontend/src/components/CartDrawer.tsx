'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { useCart } from '@/lib/cart'

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3004/api').replace(/\/$/, '')
const API_ORIGIN = API_URL.replace(/\/api$/, '')

function formatPrice(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

function imageSrc(url?: string | null): string {
  if (!url) return ''
  if (/^https?:\/\//.test(url)) return url
  if (url.startsWith('/uploads/')) return `${API_ORIGIN}${url}`
  return url
}

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, total, updateQuantity, remove, clear } = useCart()
  const [form, setForm] = useState({ name: '', phone: '' })
  const [consent, setConsent] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [orderNumber, setOrderNumber] = useState<number | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!items.length) return

    setState('sending')
    setError(null)

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          source: 'cart',
          items: items.map((item) => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
        }),
      })

      const json = await response.json()
      if (!response.ok) throw new Error(json.error || 'Не удалось оформить заказ')

      setOrderNumber(json.data?.number ?? null)
      setState('done')
      setForm({ name: '', phone: '' })
      setConsent(false)
      clear()
    } catch (submitError) {
      setState('error')
      setError(submitError instanceof Error ? submitError.message : 'Ошибка отправки')
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-[90]"
            aria-hidden
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white dark:bg-gray-900 shadow-2xl z-[100] flex flex-col"
            role="dialog"
            aria-label="Корзина"
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Корзина {items.length > 0 && <span className="text-gray-500 dark:text-gray-400">({items.length})</span>}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
                aria-label="Закрыть корзину"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {state === 'done' && (
                <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-sm">
                  {orderNumber ? `Заказ №${orderNumber} оформлен!` : 'Заказ оформлен!'} Менеджер свяжется с вами в ближайшее время.
                </div>
              )}

              {items.length === 0 && state !== 'done' && (
                <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                  <p className="mb-3">Корзина пуста</p>
                  <Link href="/sales" onClick={onClose} className="text-primary-600 underline">
                    Перейти к товарам
                  </Link>
                </div>
              )}

              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700"
                >
                  <div className="w-16 h-16 rounded bg-gray-100 dark:bg-gray-800 flex-shrink-0 overflow-hidden">
                    {item.imageUrl ? (
                      <img src={imageSrc(item.imageUrl)} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                        нет фото
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/sales/${item.slug}`}
                      onClick={onClose}
                      className="text-sm font-semibold text-gray-900 dark:text-white hover:text-primary-600 line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {formatPrice(item.price)}
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 rounded border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200"
                        aria-label="Меньше"
                      >
                        −
                      </button>
                      <span className="text-sm w-6 text-center text-gray-900 dark:text-white">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 rounded border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200"
                        aria-label="Больше"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        className="ml-auto text-xs text-gray-500 hover:text-red-600"
                      >
                        удалить
                      </button>
                    </div>
                  </div>

                  <div className="text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {items.length > 0 && (
              <form onSubmit={submit} className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                <div className="flex items-center justify-between text-base font-bold">
                  <span className="text-gray-900 dark:text-white">Итого</span>
                  <span className="text-primary-600 dark:text-primary-400">{formatPrice(total)}</span>
                </div>

                <input
                  required
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="Ваше имя"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                />
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                  placeholder="+7 (999) 123-45-67"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
                />
                <label className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    Согласен на обработку персональных данных согласно{' '}
                    <Link href="/privacy" className="text-primary-600 underline">
                      политике конфиденциальности
                    </Link>
                  </span>
                </label>

                {error && <p className="text-xs text-red-600">{error}</p>}

                <button
                  type="submit"
                  disabled={state === 'sending'}
                  className="w-full px-4 py-3 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 disabled:opacity-50"
                >
                  {state === 'sending' ? 'Отправляем…' : 'Оформить заказ'}
                </button>
              </form>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
