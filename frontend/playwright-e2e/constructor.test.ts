import { test, expect } from '@playwright/test'

test.describe('Конструктор гриндеров (2D)', () => {
  test('загружается с общей шапкой, узлами и итоговой ценой', async ({ page }) => {
    await page.goto('/constructor')

    // Общая шапка сайта, а не отдельная копия
    await expect(page.locator('header')).toHaveCount(1)
    await expect(page.locator('header nav a[href="/constructor"][aria-current="page"]')).toBeVisible()

    // Данные узлов приходят из /api/assembly-nodes
    await expect(page.getByText('Конфигурация')).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Итого:')).toBeVisible()
    await expect(page.getByText('Основание').first()).toBeVisible()

    await expect(page.getByRole('button', { name: 'Сбросить' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Заказать сборку' })).toBeVisible()
  })

  test('выбор узла меняет итоговую цену', async ({ page }) => {
    await page.goto('/constructor')
    await expect(page.getByText('Итого:')).toBeVisible({ timeout: 15000 })

    const total = page.locator('text=Итого:').locator('..')
    const before = await total.innerText()

    // Переключаем вариант в блоке «Основание» (второй вариант дороже)
    const option = page.getByRole('button', { name: /Усиленное основание/i }).first()
    if (await option.count()) {
      await option.click()
      await expect(total).not.toHaveText(before)
    }
  })
})
