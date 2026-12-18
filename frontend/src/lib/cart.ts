'use client'

import { useCallback, useEffect, useState } from 'react'

export type CartItem = {
  id: string
  name: string
  slug: string
  price: number
  imageUrl?: string | null
  quantity: number
}

const STORAGE_KEY = 'perit_cart_v1'
const EVENT = 'perit-cart-updated'

function readCart(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item) => item && typeof item.id === 'string')
      .map((item) => ({
        id: String(item.id),
        name: String(item.name ?? ''),
        slug: String(item.slug ?? ''),
        price: Number(item.price) || 0,
        imageUrl: item.imageUrl ?? null,
        quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)),
      }))
  } catch {
    return []
  }
}

function writeCart(items: CartItem[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity = 1) {
  const items = readCart()
  const existing = items.find((entry) => entry.id === item.id)
  if (existing) {
    existing.quantity = Math.min(99, existing.quantity + quantity)
  } else {
    items.push({ ...item, quantity })
  }
  writeCart(items)
}

export function setQuantity(id: string, quantity: number) {
  const items = readCart()
    .map((entry) => (entry.id === id ? { ...entry, quantity: Math.max(0, Math.min(99, quantity)) } : entry))
    .filter((entry) => entry.quantity > 0)
  writeCart(items)
}

export function removeFromCart(id: string) {
  writeCart(readCart().filter((entry) => entry.id !== id))
}

export function clearCart() {
  writeCart([])
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

/** Корзина с синхронизацией между вкладками и компонентами. */
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    const sync = () => setItems(readCart())
    sync()
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setQuantity(id, quantity)
    setItems(readCart())
  }, [])

  const remove = useCallback((id: string) => {
    removeFromCart(id)
    setItems(readCart())
  }, [])

  const clear = useCallback(() => {
    clearCart()
    setItems([])
  }, [])

  const add = useCallback((item: Omit<CartItem, 'quantity'>, quantity = 1) => {
    addToCart(item, quantity)
    setItems(readCart())
  }, [])

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: cartTotal(items),
    add,
    updateQuantity,
    remove,
    clear,
  }
}
