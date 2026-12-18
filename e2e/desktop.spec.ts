import { expect, test, type Page } from '@playwright/test'

/** Every icon on the desktop and the title of the window it opens. */
const icons = [
  ['projects/', 'C:\\projects'],
  ['experience/', 'experience'],
  ['about.txt', 'about.txt'],
  ['terminal', 'terminal'],
  ['contact', 'contact'],
  ['achievements.txt', 'achievements.txt'],
] as const

/** In the start menu and the terminal, without an icon. */
const files = [
  ['now', "now — what I'm doing"],
  ['cv.pdf', 'cv.pdf'],
  ['system.info', 'system.info'],
] as const

async function desktop(page: Page) {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'ruslan.murha' }),
  ).toBeVisible()
  // the first key finishes the boot, the next one opens the desktop
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main', { name: 'desktop' })).toBeVisible()
}

/** The window in front, by its button on the taskbar. */
function inFront(page: Page, title: string) {
  return expect(
    page
      .getByLabel('Taskbar')
      .getByRole('button', { name: title, exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
}

test('every icon on the desktop opens its window', async ({ page }) => {
  await desktop(page)

  for (const [label, title] of icons) {
    await page.getByRole('button', { name: `Open ${label}` }).dblclick()
    await expect(page.getByRole('dialog', { name: title })).toBeVisible()
    await inFront(page, title)
  }
})

test('every icon opens with open in the terminal too', async ({ page }) => {
  await desktop(page)
  await page.getByRole('button', { name: 'Open terminal' }).dblclick()
  const input = page.getByRole('textbox', { name: 'terminal command' })

  for (const [label, title] of [...icons, ...files]) {
    // the window opened last lies over the terminal: back to it, by the taskbar
    await page
      .getByLabel('Taskbar')
      .getByRole('button', { name: 'terminal', exact: true })
      .click()
    await input.fill(`open ${label}`)
    await input.press('Enter')
    await expect(page.getByRole('dialog', { name: title })).toBeVisible()
    await inFront(page, title)
  }
})

test('now, contact and cv answer in the terminal', async ({ page }) => {
  await desktop(page)
  await page.getByRole('button', { name: 'Open terminal' }).dblclick()
  const terminal = page.getByRole('dialog', { name: 'terminal' })
  const input = terminal.getByRole('textbox', { name: 'terminal command' })

  await input.fill('now')
  await input.press('Enter')
  await expect(terminal.getByText(/^looking for {3}/)).toBeVisible()

  await input.fill('contact | grep github')
  await input.press('Enter')
  await expect(
    terminal.getByText(/^github\s+https:\/\/github.com/),
  ).toBeVisible()

  await input.fill('cv')
  await input.press('Enter')
  await inFront(page, 'cv.pdf')
})

test('now opens from the start menu, the cv with the C key', async ({
  page,
}) => {
  await desktop(page)

  await page.getByRole('button', { name: 'START' }).click()
  await page
    .getByRole('navigation', { name: 'Start menu' })
    .getByRole('button', { name: 'now.json' })
    .click()
  const now = page.getByRole('dialog', { name: "now — what I'm doing" })
  await expect(now.getByText('looking for')).toBeVisible()

  await page.getByRole('main', { name: 'desktop' }).click({
    position: { x: 5, y: 5 },
  })
  await page.keyboard.press('c')
  const cv = page.getByRole('dialog', { name: 'cv.pdf' })
  await expect(cv).toBeVisible()
  // no cv.pdf in the repository: the window says so instead of a blank page
  await expect(cv.getByRole('status')).toContainText('cv.pdf is not on this')
})
