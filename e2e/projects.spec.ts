import { expect, test } from '@playwright/test'

test('boot, projects, a project, the next one and back', async ({ page }) => {
  await page.goto('/')

  // the first key finishes the boot, the next one opens the desktop
  await expect(
    page.getByRole('heading', { level: 1, name: 'ruslan.murha' }),
  ).toBeVisible()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main', { name: 'desktop' })).toBeVisible()

  await page.getByRole('button', { name: 'Open projects/' }).dblclick()
  const explorer = page.getByRole('grid', { name: 'projects' })
  await explorer.getByRole('row', { name: /^minibank\// }).dblclick()

  const card = page.getByRole('dialog', { name: 'minibank — case' })
  await expect(
    card.getByRole('heading', { name: 'minibank', exact: true }),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/p\/minibank$/)

  await card.getByRole('button', { name: 'next project' }).click()
  await expect(
    page
      .getByRole('dialog', { name: 'broken-link-checker — case' })
      .getByRole('heading', { name: 'broken link checker', exact: true }),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/p\/broken-link-checker$/)

  await page.goBack()
  await expect(page).toHaveURL(/\/p\/minibank$/)
  await expect(
    page.getByRole('heading', { name: 'minibank', exact: true }),
  ).toBeVisible()
})

test('a link to a project opens it straight away', async ({ page }) => {
  await page.goto('/p/phantasm')

  const card = page.getByRole('dialog', { name: 'phantasm — case' })
  await expect(
    card.getByRole('heading', { name: 'phantasm', exact: true }),
  ).toBeVisible()
  // no boot screen for whoever was sent a link
  await expect(page.getByRole('main', { name: 'desktop' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0)
})

test('a link to a project that does not exist says so', async ({ page }) => {
  await page.goto('/p/no-such-project')

  await expect(page.getByText('no such project:')).toBeVisible()
  await page.getByRole('button', { name: /open C:\\projects/ }).click()
  await expect(page.getByRole('grid', { name: 'projects' })).toBeVisible()
})
