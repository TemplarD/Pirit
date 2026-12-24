import { test, expect } from '@playwright/test'

test.describe('Тема', () => {
  test('переключатель меняет тему, выбор сохраняется и приходит с сервера', async ({ page }) => {
    await page.goto('/')

    // По умолчанию светлая
    await expect(page.locator('html')).not.toHaveClass(/dark/)

    await page.getByRole('button', { name: 'Переключить на тёмную тему' }).first().click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.getByRole('button', { name: 'Переключить на светлую тему' }).first()).toBeVisible()

    // Перезагрузка: класс dark уже в серверном HTML (без мигания)
    await page.reload()
    await expect(page.locator('html')).toHaveClass(/dark/)

    const ssr = await page.request.get('/')
    expect(await ssr.text()).toContain('class="dark"')

    // Возврат к светлой
    await page.getByRole('button', { name: 'Переключить на светлую тему' }).first().click()
    await expect(page.locator('html')).not.toHaveClass(/dark/)
  })

  test('системная тёмная тема применяется до выбора пользователя', async ({ browser }) => {
    // emulateMedia работает только до первой навигации — создаём контекст с colorScheme
    const context = await browser.newContext({ colorScheme: 'dark' })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await context.close()
  })
})

test.describe('Язык', () => {
  test('EN переключает меню и сохраняется на сервере (без прыжка после перезагрузки)', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('header nav')).toContainText('Продажа')

    await page.getByRole('button', { name: 'English' }).first().click()

    await expect(page.locator('header nav')).toContainText('Sales')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')

    // Серверный HTML после перезагрузки уже на английском
    await page.reload()
    await expect(page.locator('header nav')).toContainText('Sales')

    const ssr = await page.request.get('/')
    const html = await ssr.text()
    expect(html).toContain('lang="en"')
    expect(html).toContain('>Sales<')

    // И обратно на русский
    await page.getByRole('button', { name: 'Русский' }).first().click()
    await expect(page.locator('header nav')).toContainText('Продажа')
  })
})
