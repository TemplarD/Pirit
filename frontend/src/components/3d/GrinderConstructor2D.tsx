'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import ThemeToggle from '@/components/ui/ThemeToggle'
import LanguageToggle from '@/components/ui/LanguageToggle'
import { useLanguage } from '@/contexts/LanguageContext'
import { useSettings } from '@/contexts/SettingsContext';

/** Данные приходят из /api/assembly-nodes (Prisma: AssemblyNode + Component). */
type ComponentDto = {
  id: string
  name: string
  category: string
  price: string | number
  thumbnailUrl: string | null
  specifications: Record<string, unknown> | null
}

type AssemblyNodeDto = {
  id: string
  name: string
  slug: string
  nodeType: string
  isRequired: boolean
  sortOrder: number
  components: ComponentDto[]
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3004/api').replace(/\/$/, '')
const API_ORIGIN = API_URL.replace(/\/api$/, '')

/** Схематичный слой по типу узла — пока у компонентов нет фотографий. */
function layerSvg(nodeType: string, color: string): string {
  switch (nodeType.toUpperCase()) {
    case 'BASE':
      return `<rect x="40" y="380" width="400" height="110" rx="10" fill="${color}"/>
              <rect x="60" y="400" width="360" height="70" rx="6" fill="#1f2937" opacity="0.35"/>
              <circle cx="110" cy="470" r="12" fill="#111827" opacity="0.7"/>
              <circle cx="370" cy="470" r="12" fill="#111827" opacity="0.7"/>`
    case 'FRAME':
      return `<rect x="180" y="90" width="120" height="300" rx="8" fill="${color}"/>
              <rect x="196" y="110" width="88" height="260" rx="4" fill="#1f2937" opacity="0.25"/>
              <rect x="160" y="120" width="25" height="270" rx="4" fill="${color}" opacity="0.85"/>
              <rect x="295" y="120" width="25" height="270" rx="4" fill="${color}" opacity="0.85"/>`
    case 'MOTOR':
      return `<circle cx="240" cy="210" r="62" fill="${color}"/>
              <circle cx="240" cy="210" r="40" fill="#1f2937" opacity="0.35"/>
              <circle cx="240" cy="210" r="14" fill="#111827" opacity="0.6"/>
              <rect x="228" y="272" width="24" height="70" rx="6" fill="${color}" opacity="0.8"/>`
    case 'DRIVE_ROLLER':
    case 'IDLER_ROLLER':
      return `<circle cx="240" cy="300" r="46" fill="${color}"/>
              <circle cx="240" cy="300" r="18" fill="#111827" opacity="0.55"/>`
    case 'BELT':
      return `<path d="M150 300 L330 300 L330 360 L150 360 Z" fill="${color}" opacity="0.75"/>`
    case 'TENSIONER':
      return `<rect x="300" y="230" width="34" height="140" rx="6" fill="${color}"/>`
    case 'GUARD':
      return `<path d="M170 140 Q240 90 310 140 L310 190 Q240 140 170 190 Z" fill="${color}" opacity="0.8"/>`
    default:
      return `<rect x="200" y="250" width="80" height="80" rx="8" fill="${color}" opacity="0.9"/>`
  }
}

const LAYER_COLORS: Record<string, string> = {
  BASE: '#486581',
  FRAME: '#627D98',
  MOTOR: '#829AB1',
  DRIVE_ROLLER: '#9FB3C8',
  IDLER_ROLLER: '#9FB3C8',
  BELT: '#E8A838',
  TENSIONER: '#829AB1',
  GUARD: '#CC872E',
  ACCESSORY: '#627D98',
}

function priceNumber(value: string | number): number {
  const numeric = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(numeric) ? numeric : 0
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export default function GrinderConstructor2D() {
  const { t } = useLanguage()
  const { settings, phoneHref } = useSettings()

  const [nodes, setNodes] = useState<AssemblyNodeDto[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Record<string, string>>({})
  const [zoom, setZoom] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [showConfig, setShowConfig] = useState(true)

  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [orderOpen, setOrderOpen] = useState(false)
  const [orderData, setOrderData] = useState({ name: '', phone: '' })
  const [orderState, setOrderState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [orderError, setOrderError] = useState<string | null>(null)

  // Загрузка узлов и компонентов из БД
  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const response = await fetch(`${API_URL}/assembly-nodes`, { cache: 'no-store' })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const json = (await response.json()) as { data?: AssemblyNodeDto[] }
        const data = (json.data || []).filter((node) => node.components && node.components.length > 0)

        if (cancelled) return
        setNodes(data)

        const defaults: Record<string, string> = {}
        data.forEach((node) => {
          if (node.components[0]) defaults[node.id] = node.components[0].id
        })
        setSelected(defaults)
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : 'Ошибка загрузки')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const selectedComponents = useMemo(() => {
    return nodes
      .map((node) => {
        const component = node.components.find((item) => item.id === selected[node.id])
        return component ? { node, component } : null
      })
      .filter((entry): entry is { node: AssemblyNodeDto; component: ComponentDto } => entry !== null)
  }, [nodes, selected])

  const totalPrice = selectedComponents.reduce(
    (sum, { component }) => sum + priceNumber(component.price),
    0
  )

  const layers = useMemo(() => {
    return [...nodes]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((node) => {
        const component = node.components.find((item) => item.id === selected[node.id])
        return component ? { node, component } : null
      })
      .filter((entry): entry is { node: AssemblyNodeDto; component: ComponentDto } => entry !== null)
  }, [nodes, selected])

  const handleSelect = (nodeId: string, componentId: string) => {
    setSelected((prev) => ({ ...prev, [nodeId]: componentId }))
    setSaveMessage(null)
  }

  const handleReset = () => {
    const defaults: Record<string, string> = {}
    nodes.forEach((node) => {
      if (node.components[0]) defaults[node.id] = node.components[0].id
    })
    setSelected(defaults)
    setZoom(1)
    setPosition({ x: 0, y: 0 })
    setSaveMessage(null)
  }

  const handleWheel = (event: React.WheelEvent) => {
    event.preventDefault()
    setZoom((prev) => Math.min(3, Math.max(0.5, prev + (event.deltaY < 0 ? 0.1 : -0.1))))
  }

  const handleMouseDown = (event: React.MouseEvent) => {
    if (zoom <= 1) return
    setIsDragging(true)
    setDragStart({ x: event.clientX - position.x, y: event.clientY - position.y })
  }

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging || zoom <= 1) return
    setPosition({ x: event.clientX - dragStart.x, y: event.clientY - dragStart.y })
  }

  const saveConfig = useCallback(async () => {
    setSaving(true)
    setSaveMessage(null)
    try {
      const configuration: Record<string, string> = {}
      selectedComponents.forEach(({ node, component }) => {
        configuration[node.nodeType] = component.id
      })

      const response = await fetch(`${API_URL}/configs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Сборка ${new Date().toLocaleDateString('ru-RU')}`,
          configuration,
          componentsTotal: totalPrice,
          totalPrice,
        }),
      })

      const json = await response.json()
      if (!response.ok) throw new Error(json.error || 'Не удалось сохранить')

      setSaveMessage('Конфигурация сохранена. Менеджер увидит её в заявке.')
      return json.data
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : 'Не удалось сохранить конфигурацию')
      return null
    } finally {
      setSaving(false)
    }
  }, [selectedComponents, totalPrice])

  const submitOrder = async (event: React.FormEvent) => {
    event.preventDefault()
    setOrderState('sending')
    setOrderError(null)

    const summary = selectedComponents
      .map(({ node, component }) => `${node.name}: ${component.name} (${formatPrice(priceNumber(component.price))})`)
      .join('\n')

    try {
      const response = await fetch(`${API_URL}/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: orderData.name,
          phone: orderData.phone,
          type: 'PRODUCT',
          message: `Заявка из конструктора\n${summary}\nИтого: ${formatPrice(totalPrice)}`,
        }),
      })

      const json = await response.json()
      if (!response.ok) throw new Error(json.error || 'Не удалось отправить заявку')

      setOrderState('done')
      setOrderData({ name: '', phone: '' })
    } catch (error) {
      setOrderState('error')
      setOrderError(error instanceof Error ? error.message : 'Ошибка отправки')
    }
  }

  const hasData = nodes.length > 0

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">ГМ</span>
              </div>
              <span className="font-bold text-xl text-gray-900 dark:text-white">ГриндерМастер</span>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/sales" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 font-medium">
                {t('nav.sales')}
              </Link>
              <Link href="/repair" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 font-medium">
                {t('nav.repair')}
              </Link>
              <Link href="/constructor" className="text-primary-600 dark:text-primary-400 font-medium">
                {t('nav.constructor')}
              </Link>
              <Link href="/contacts" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 font-medium">
                {t('nav.contacts')}
              </Link>
            </nav>

            <div className="hidden md:flex items-center space-x-4">
              <a href={phoneHref} className="text-primary-600 dark:text-primary-400 font-semibold">
                {settings.phone}
              </a>
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Холст */}
        <section className="relative flex-1 min-h-[380px] bg-gray-100 dark:bg-gray-800 overflow-hidden">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-gray-400">
              Загружаем компоненты…
            </div>
          )}

          {!loading && !hasData && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
              <p className="text-gray-700 dark:text-gray-300 font-semibold">Конструктор пока недоступен</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {loadError ? `Причина: ${loadError}` : 'В базе нет узлов сборки — добавьте их в админке.'}
              </p>
            </div>
          )}

          {hasData && (
            <div
              className="absolute inset-0 flex items-center justify-center p-4 overflow-hidden cursor-grab active:cursor-grabbing"
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
            >
              <div
                className="relative transition-transform duration-100 ease-out"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                }}
              >
                <svg
                  viewBox="0 0 480 560"
                  role="img"
                  aria-label="Схема собираемого гриндера"
                  className="w-[320px] sm:w-[380px] lg:w-[440px] h-auto drop-shadow-xl"
                >
                  <rect x="0" y="0" width="480" height="560" rx="16" fill="#f8fafc" />
                  <rect x="0" y="0" width="480" height="560" rx="16" fill="url(#grid)" opacity="0.5" />
                  <defs>
                    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#cbd5e1" strokeWidth="1" />
                    </pattern>
                  </defs>
                  {layers.map(({ node, component }) => (
                    <g key={node.id} style={{ transition: 'opacity 200ms' }}>
                      <g
                        dangerouslySetInnerHTML={{
                          __html: layerSvg(node.nodeType, LAYER_COLORS[node.nodeType] || '#486581'),
                        }}
                      />
                    </g>
                  ))}
                  <text x="24" y="536" fontSize="13" fill="#64748b">
                    {selectedComponents.length} из {nodes.length} узлов · {formatPrice(totalPrice)}
                  </text>
                </svg>
              </div>
            </div>
          )}

          {hasData && (
            <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-10">
              <button
                onClick={() => setZoom((z) => Math.min(3, z + 0.2))}
                className="w-11 h-11 rounded-full bg-white/90 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700 shadow text-xl text-gray-700 dark:text-gray-200"
                aria-label="Увеличить"
              >
                +
              </button>
              <div className="text-center text-xs font-semibold text-gray-700 dark:text-gray-200 bg-white/90 dark:bg-gray-800/90 rounded px-2 py-1">
                {Math.round(zoom * 100)}%
              </div>
              <button
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}
                className="w-11 h-11 rounded-full bg-white/90 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700 shadow text-xl text-gray-700 dark:text-gray-200"
                aria-label="Уменьшить"
              >
                −
              </button>
            </div>
          )}
        </section>

        {/* Панель конфигурации */}
        <aside className="w-full lg:w-[380px] flex-shrink-0 bg-white dark:bg-gray-800 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-gray-700 flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">{t('constructor.configuration')}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {selectedComponents.length} из {nodes.length} узлов
              </p>
            </div>
            <button
              onClick={handleReset}
              className="text-sm px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              {t('constructor.reset')}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {!hasData && !loading && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Панель появится, когда в базе будут узлы и компоненты.
              </p>
            )}

            {nodes.map((node) => (
              <div key={node.id} className="border-b border-gray-100 dark:border-gray-700 pb-3 last:border-0">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{node.name}</h3>
                  {node.isRequired && <span className="text-[11px] text-primary-600 dark:text-primary-400">обязательно</span>}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {node.components.map((component) => {
                    const active = selected[node.id] === component.id
                    return (
                      <button
                        key={component.id}
                        onClick={() => handleSelect(node.id, component.id)}
                        aria-pressed={active}
                        className={`flex items-center gap-3 p-2 rounded-lg border text-left transition-colors ${
                          active
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        <div
                          className="w-12 h-12 rounded bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0"
                          dangerouslySetInnerHTML={{
                            __html: `<svg viewBox="0 0 480 560" class="w-full h-full">${layerSvg(
                              node.nodeType,
                              LAYER_COLORS[node.nodeType] || '#486581'
                            )}</svg>`,
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm text-gray-900 dark:text-white truncate">{component.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {formatPrice(priceNumber(component.price))}
                          </div>
                        </div>
                        {active && <span className="text-primary-600 dark:text-primary-400 text-sm">✓</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">{t('constructor.total')}</span>
              <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">{formatPrice(totalPrice)}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => void saveConfig()}
                disabled={!hasData || saving}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                {saving ? 'Сохраняем…' : t('constructor.save')}
              </button>
              <button
                onClick={() => setOrderOpen((open) => !open)}
                disabled={!hasData}
                className="px-3 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-50"
              >
                Заказать сборку
              </button>
            </div>

            {saveMessage && <p className="text-xs text-gray-600 dark:text-gray-400">{saveMessage}</p>}

            <AnimatePresence>
              {orderOpen && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={submitOrder}
                  className="space-y-2 overflow-hidden"
                >
                  {orderState === 'done' ? (
                    <p className="text-sm text-green-700 dark:text-green-400">
                      Заявка отправлена — менеджер свяжется с вами.
                    </p>
                  ) : (
                    <>
                      <input
                        required
                        value={orderData.name}
                        onChange={(event) => setOrderData((prev) => ({ ...prev, name: event.target.value }))}
                        placeholder="Ваше имя"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      />
                      <input
                        required
                        type="tel"
                        value={orderData.phone}
                        onChange={(event) => setOrderData((prev) => ({ ...prev, phone: event.target.value }))}
                        placeholder="+7 (999) 123-45-67"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      />
                      <label className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <input type="checkbox" required className="mt-0.5" />
                        <span>
                          Согласен на обработку персональных данных согласно{' '}
                          <Link href="/privacy" className="text-primary-600 underline">
                            политике конфиденциальности
                          </Link>
                        </span>
                      </label>
                      {orderError && <p className="text-xs text-red-600">{orderError}</p>}
                      <button
                        type="submit"
                        disabled={orderState === 'sending'}
                        className="w-full px-3 py-2 rounded-lg bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 disabled:opacity-50"
                      >
                        {orderState === 'sending' ? 'Отправляем…' : 'Отправить заявку'}
                      </button>
                    </>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </aside>
      </main>
    </div>
  )
}
