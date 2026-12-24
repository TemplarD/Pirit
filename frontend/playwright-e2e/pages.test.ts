import { test, expect } from '@playwright/test'

test.describe('Страницы и общая шапка', () => {
  test('главная загружается с заголовком и меню', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/ГриндерМастер/)
    await expect(page.locator('h1').first()).toBeVisible()

    // На десктопе (>=1024px) меню видно, бургера нет
    await expect(page.getByRole('link', { name: 'Продажа' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ремонт' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Конструктор' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Контакты' }).first()).toBeVisible()
  })

  test('переходы по меню не ломают шапку, активный пункт подсвечен', async ({ page }) => {
    await page.goto('/')

    for (const [name, path] of [
      ['Продажа', '/sales'],
      ['Ремонт', '/repair'],
      ['Конструктор', '/constructor'],
      ['Контакты', '/contacts'],
    ] as const) {
      await page.getByRole('link', { name, exact: true }).first().click()
      await expect(page).toHaveURL(path)

      const active = page.locator('header nav a[aria-current="page"]').first()
      await expect(active).toBeVisible()
    }
  })

  test('шапка и подвал одинаковы на всех страницах, включая конструктор', async ({ page }) => {
    const pages = ['/', '/sales', '/repair', '/constructor', '/contacts']
    const heights: number[] = []

    for (const path of pages) {
      await page.goto(path)
      await expect(page.locator('header')).toHaveCount(1)
      await expect(page.locator('footer')).toHaveCount(1)
      await expect(page.locator('header nav a')).toHaveCount(4)

      const box = await page.locator('header').boundingBox()
      expect(box, `шапка на ${path}`).not.toBeNull()
      heights.push(Math.round(box!.height))
    }

    // Высота шапки не «прыгает» между страницами
    expect(new Set(heights).size).toBe(1)

    // На конструкторе — та же шапка (логотип, меню, переключатели), а не её копия
    await page.goto('/constructor')
    await expect(page.locator('header nav a[href="/constructor"][aria-current="page"]')).toBeVisible()
  })

  test('на мобильной ширине показывается бургер и меню открывается', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    // Меню в бургере: на узком экране desktop-навигация скрыта
    await expect(page.locator('header nav')).toBeHidden()

    const burger = page.getByRole('button', { name: 'Открыть меню' })
    await expect(burger).toBeVisible()
    await burger.click()

    await expect(page.getByRole('button', { name: 'Закрыть меню' })).toBeVisible()
    const mobileLink = page.locator('header a[href="/sales"]').filter({ hasText: 'Продажа' }).last()
    await expect(mobileLink).toBeVisible()
  })
})
