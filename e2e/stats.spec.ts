import { expect, test, type Locator } from '@playwright/test'

/** Whether the canvas has anything drawn on it. */
async function drawn(canvas: Locator) {
  return canvas.evaluate((element: HTMLCanvasElement) => {
    const context = element.getContext('2d')
    if (!context || element.width === 0) return false
    const { data } = context.getImageData(0, 0, element.width, element.height)
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) return true
    return false
  })
}

test('statistics open from the card and → switches the view', async ({
  page,
}) => {
  await page.goto('/p/murha-me')

  const card = page.getByRole('dialog', { name: 'murha-me — case' })
  await card.getByRole('button', { name: 'statistics' }).click()

  const stats = page.getByRole('dialog', { name: 'murha-me — statistics' })
  const clock = stats.getByRole('img', { name: 'commits by hour of day' })
  await expect(clock).toBeVisible()
  await expect(stats.getByText(/^\d+ commits · /)).toBeVisible()
  await expect.poll(() => drawn(clock)).toBe(true)

  await page.keyboard.press('ArrowRight')
  await expect(
    stats.getByRole('img', { name: 'activity over time' }),
  ).toBeVisible()
  await expect(stats.getByRole('button', { name: 'timeline' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  // the arrows went to the statistics, not to the card behind them
  await expect(page).toHaveURL(/\/p\/murha-me$/)

  await stats.getByRole('button', { name: 'lanes' }).click()
  await expect(
    stats.getByRole('img', { name: 'file types over time' }),
  ).toBeVisible()
})

test('statistics open from the terminal in the view asked for', async ({
  page,
}) => {
  await page.goto('/p/murha-me')
  await page.getByRole('button', { name: 'Open terminal' }).dblclick()

  const input = page.getByRole('textbox', { name: 'terminal command' })
  await input.fill('stats murha-me --view modules')
  await input.press('Enter')

  const stats = page.getByRole('dialog', { name: 'murha-me — statistics' })
  await expect(
    stats.getByRole('img', { name: 'lines by folder' }),
  ).toBeVisible()
  await expect(stats.getByRole('button', { name: 'modules' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('a project from its own repository has statistics too', async ({
  page,
}) => {
  await page.goto('/p/minibank')

  await page
    .getByRole('dialog', { name: 'minibank — case' })
    .getByRole('button', { name: 'statistics' })
    .click()
  await expect(
    page
      .getByRole('dialog', { name: 'minibank — statistics' })
      .getByText(/^\d+ commits · /),
  ).toBeVisible()
})
