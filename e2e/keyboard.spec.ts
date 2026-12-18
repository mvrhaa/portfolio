import { expect, test, type Locator, type Page } from '@playwright/test'

/*
 * The whole site without a mouse: everything here is reached with Tab,
 * Enter, the arrows and Escape, the way a screen reader user or anyone
 * with a broken trackpad gets around.
 */

async function bootByKeyboard(page: Page) {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'ruslan.murha' }),
  ).toBeVisible()
  // the first key finishes the boot, the next one opens the desktop
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main', { name: 'desktop' })).toBeVisible()
  // the windows open one by one after the boot, the terminal takes the keys
  await expect(
    page.getByRole('textbox', { name: 'terminal command' }),
  ).toBeFocused()
}

/** Tab forward until the element has the focus, as a person would. */
async function tabTo(page: Page, target: Locator) {
  for (let presses = 0; presses < 60; presses++) {
    if (await target.evaluate((element) => element === document.activeElement))
      return
    await page.keyboard.press('Tab')
  }
  await expect(target).toBeFocused()
}

test('out of the terminal, to a project and its neighbour', async ({
  page,
}) => {
  await bootByKeyboard(page)

  // with nothing typed Tab leaves the terminal instead of completing
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('textbox', { name: 'terminal command' }),
  ).not.toBeFocused()

  await tabTo(
    page,
    page
      .getByLabel('Taskbar')
      .getByRole('button', { name: 'C:\\projects', exact: true }),
  )
  await page.keyboard.press('Enter')
  const explorer = page.getByRole('grid', { name: 'projects' })
  await expect(explorer).toBeFocused()

  // down to minibank, wherever it stands in the list
  const names = await explorer.getByRole('row').allTextContents()
  const minibank = names.findIndex((name) => name.startsWith('minibank/'))
  await page.keyboard.press('Home')
  // the first row is the header, not a project
  for (let row = 1; row < minibank; row++)
    await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')

  const card = page.getByRole('dialog', { name: 'minibank — case' })
  await expect(
    card.getByRole('heading', { name: 'minibank', exact: true }),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/p\/minibank$/)

  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/\/p\/broken-link-checker$/)
  const next = page.getByRole('dialog', { name: 'broken-link-checker — case' })
  await expect(next).toBeVisible()

  // Escape closes the window in front, and only that one
  await page.keyboard.press('Escape')
  await expect(next).toBeHidden()
  await expect(explorer).toBeVisible()
})

test('Escape clears the desktop, Tab finds the skip link and the icons', async ({
  page,
}) => {
  await bootByKeyboard(page)
  await expect(page.getByRole('dialog')).toHaveCount(5)

  // one Escape for every window, the one in front first
  for (let left = 5; left > 0; left--) {
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(left - 1)
  }

  // the skip link to the plain list comes first, the icons right after it
  await tabTo(page, page.getByRole('link', { name: 'skip to the plain list' }))
  await page.keyboard.press('Tab')
  const projects = page.getByRole('button', { name: 'Open projects/' })
  await expect(projects).toBeFocused()

  // icons stand in two columns: right is the neighbour, left comes back
  await page.keyboard.press('ArrowRight')
  await expect(projects).not.toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(projects).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('grid', { name: 'projects' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.keyboard.press('l')
  await expect(page).toHaveURL(/\/list$/)
  await expect(
    page.getByRole('heading', { level: 2, name: 'projects' }),
  ).toBeVisible()
})

test('the plain list is read by Tab, a project link opens it', async ({
  page,
}) => {
  await page.goto('/list')

  // the first stop is the way back to the desktop
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'desktop version', exact: true }),
  ).toBeFocused()

  await tabTo(
    page,
    page
      .getByRole('article')
      .getByRole('link', { name: 'minibank', exact: true }),
  )
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/p\/minibank$/)
  await expect(
    page.getByRole('dialog', { name: 'minibank — case' }),
  ).toBeVisible()
})
