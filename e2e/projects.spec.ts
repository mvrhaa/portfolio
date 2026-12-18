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
  await explorer.getByRole('row', { name: /^project-2\// }).dblclick()

  const card = page.getByRole('dialog', { name: 'project-2 — case' })
  await expect(card.getByRole('heading', { name: 'Project 2' })).toBeVisible()
  await expect(page).toHaveURL(/\/p\/project-2$/)

  await card.getByRole('button', { name: 'next project' }).click()
  await expect(
    page
      .getByRole('dialog', { name: 'project-3 — case' })
      .getByRole('heading', { name: 'Project 3' }),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/p\/project-3$/)

  await page.goBack()
  await expect(page).toHaveURL(/\/p\/project-2$/)
  await expect(page.getByRole('heading', { name: 'Project 2' })).toBeVisible()
})

test('a link to a project opens it straight away', async ({ page }) => {
  await page.goto('/p/project-4')

  const card = page.getByRole('dialog', { name: 'project-4 — case' })
  await expect(card.getByRole('heading', { name: 'Project 4' })).toBeVisible()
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
