import { describe, it, expect, beforeEach } from 'vitest'
import {
  addToCart,
  setQuantity,
  removeFromCart,
  clearCart,
  cartTotal,
} from '@/lib/cart'

const PRODUCT = {
  id: 'p1',
  name: 'Гриндер ГМ-2000',
  slug: 'grinder-gm-2000',
  price: 149000,
  imageUrl: null,
}

const SECOND = {
  id: 'p2',
  name: 'Абразивные ленты',
  slug: 'abrasive-belts-set',
  price: 12000,
  imageUrl: null,
}

describe('Корзина (localStorage)', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('добавляет товар и повторное добавление увеличивает количество', () => {
    addToCart(PRODUCT)
    addToCart(PRODUCT)

    const stored = JSON.parse(window.localStorage.getItem('perit_cart_v1') || '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0].quantity).toBe(2)
  })

  it('складывает разные товары и считает сумму', () => {
    addToCart(PRODUCT, 1)
    addToCart(SECOND, 2)

    const stored = JSON.parse(window.localStorage.getItem('perit_cart_v1') || '[]')
    expect(stored).toHaveLength(2)
    expect(cartTotal(stored)).toBe(149000 + 24000)
  })

  it('ограничивает количество сотней', () => {
    addToCart(PRODUCT, 1)
    setQuantity('p1', 150)

    const stored = JSON.parse(window.localStorage.getItem('perit_cart_v1') || '[]')
    expect(stored[0].quantity).toBe(99)
  })

  it('удаляет позицию, если количество стало 0', () => {
    addToCart(PRODUCT)
    setQuantity('p1', 0)

    const stored = JSON.parse(window.localStorage.getItem('perit_cart_v1') || '[]')
    expect(stored).toHaveLength(0)
  })

  it('удаляет позицию по id и очищает корзину', () => {
    addToCart(PRODUCT)
    addToCart(SECOND)

    removeFromCart('p1')
    expect(JSON.parse(window.localStorage.getItem('perit_cart_v1') || '[]')).toHaveLength(1)

    clearCart()
    expect(JSON.parse(window.localStorage.getItem('perit_cart_v1') || '[]')).toHaveLength(0)
  })

  it('игнорирует повреждённые данные в хранилище', () => {
    window.localStorage.setItem('perit_cart_v1', 'не json')

    expect(() => addToCart(PRODUCT)).not.toThrow()
    const stored = JSON.parse(window.localStorage.getItem('perit_cart_v1') || '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0].id).toBe('p1')
  })
})
