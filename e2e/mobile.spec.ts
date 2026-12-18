import { expect, test, type Page } from '@playwright/test'

/*
 * Runs in the mobile project only (a phone screen with touch): windows are
 * sheets over the whole screen, back closes them, nothing is dragged.
 */

async function bootByTap(page: Page) {
  await page.goto('/')
  await expect(page.getByText('Tap to boot')).toBeVisible()
  // the first tap finishes the boot, the next one opens the desktop
  await page.locator('body').tap()
  await page.locator('body').tap()
  await expect(page.getByRole('main', { name: 'desktop' })).toBeVisible()
}

/** The sheet covers the screen from edge to edge. */
async function coversTheScreen(page: Page, title: string) {
  const sheet = page.getByRole('dialog', { name: title })
  await expect(sheet).toBeVisible()
  const box = await sheet.boundingBox()
  const viewport = page.viewportSize()!
  expect(box!.width).toBeGreaterThanOrEqual(viewport.width - 1)
  return sheet
}

test('a tap boots, an icon opens a sheet, back closes it', async ({ page }) => {
  await bootByTap(page)
  // a phone starts on the icons, with no window over them
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: 'Open about.txt' }).dblclick()
  const sheet = await coversTheScreen(page, 'about.txt')
  // a sheet has no minimize, maximize or resize: only back and close
  await expect(page.getByRole('button', { name: 'minimize' })).toHaveCount(0)

  await sheet.getByRole('button', { name: /back/ }).tap()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a project link opens its card as a sheet', async ({ page }) => {
  await page.goto('/p/minibank')

  const card = await coversTheScreen(page, 'minibank — case')
  await expect(
    card.getByRole('heading', { name: 'minibank', exact: true }),
  ).toBeVisible()

  await card.getByRole('button', { name: 'next project' }).tap()
  await expect(page).toHaveURL(/\/p\/broken-link-checker$/)
  await coversTheScreen(page, 'broken-link-checker — case')
})

test('the plain list fits the phone, no sideways scroll', async ({ page }) => {
  await page.goto('/list')
  await expect(
    page.getByRole('heading', { level: 2, name: 'projects' }),
  ).toBeVisible()

  const width = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(width).toBeLessThanOrEqual(page.viewportSize()!.width)

  await page
    .getByRole('article')
    .getByRole('link', { name: 'phantasm', exact: true })
    .tap()
  await expect(page).toHaveURL(/\/p\/phantasm$/)
  await coversTheScreen(page, 'phantasm — case')
})
