import { test, expect } from '@playwright/test'

test.describe('Каталог → корзина → заказ', () => {
  test('товар добавляется в корзину и заказ оформляется', async ({ page }) => {
    await page.goto('/sales')

    // Ждём карточки товаров из API
    const buyButtons = page.getByRole('button', { name: 'Купить' })
    await expect(buyButtons.first()).toBeVisible({ timeout: 15000 })

    await buyButtons.first().click()

    // Открылась корзина с товаром
    const cart = page.getByRole('dialog', { name: 'Корзина' })
    await expect(cart).toBeVisible()
    await expect(cart).toContainText('Итого')

    // Заполняем форму заказа
    await cart.getByPlaceholder('Ваше имя').fill('E2E Тест')
    await cart.getByPlaceholder('+7 (999) 123-45-67').fill('+7 999 123-45-67')
    await cart.getByRole('checkbox').check()

    const orderResponse = page.waitForResponse(
      (res) => res.url().includes('/api/orders') && res.request().method() === 'POST'
    )
    await cart.getByRole('button', { name: 'Оформить заказ' }).click()

    const response = await orderResponse
    expect(response.status()).toBe(201)
    const json = await response.json()
    expect(json.data?.number).toBeGreaterThan(0)

    // Сообщение об успехе с номером заказа
    await expect(cart).toContainText(`Заказ №${json.data.number} оформлен!`)
  })

  test('кнопка «Оформить заказ» в шапке каталога скроллит к форме', async ({ page }) => {
    await page.goto('/sales')
    const cta = page.getByRole('link', { name: 'Оформить заказ' })
    await expect(cta).toBeVisible()
    await expect(cta).toHaveAttribute('href', '#order-form')
    await expect(page.locator('#order-form')).toBeVisible()
  })
})
