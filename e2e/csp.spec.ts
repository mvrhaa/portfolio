import { expect, test, type Page } from '@playwright/test'

/*
 * The built site carries a strict Content Security Policy. A tour of
 * everything it can show must not trip it once: a blocked script, style,
 * font or image would mean a broken page in production.
 */

async function watchViolations(page: Page) {
  const violations: string[] = []
  await page.exposeFunction('reportViolation', (text: string) => {
    violations.push(text)
  })
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      const report = (
        window as unknown as { reportViolation(text: string): void }
      ).reportViolation
      report(
        `${event.effectiveDirective} blocked ${event.blockedURI} at ${event.sourceFile}:${event.lineNumber}:${event.columnNumber}`,
      )
    })
  })
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      violations.push(message.text())
    }
  })
  return violations
}

test('every page has the policy and nothing breaks it', async ({ page }) => {
  const violations = await watchViolations(page)

  await page.goto('/')
  const policy = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute('content')
  expect(policy).toContain("script-src 'self'")

  // the boot, the desktop and every window it opens by itself
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main', { name: 'desktop' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(5)
  const input = page.getByRole('textbox', { name: 'terminal command' })
  for (const command of [
    'neofetch',
    'open cv.pdf',
    'open now',
    'stats murha-me',
  ]) {
    await page
      .getByLabel('Taskbar')
      .getByRole('button', { name: 'terminal', exact: true })
      .click()
    await input.fill(command)
    await input.press('Enter')
  }
  await expect(
    page.getByRole('dialog', { name: 'murha-me — statistics' }),
  ).toBeVisible()

  // a card with a cover and a video demo
  await page.goto('/p/lod-qaoa')
  await page.getByRole('button', { name: 'run demo' }).click()
  await expect(page.getByLabel('recording of lod-qaoa')).toBeVisible()

  await page.goto('/list')
  await expect(
    page.getByRole('heading', { level: 2, name: 'projects' }),
  ).toBeVisible()

  await page.goto('/no-such-page')
  await expect(
    page.locator('meta[http-equiv="Content-Security-Policy"]'),
  ).toHaveCount(1)

  // give late fonts and images a moment to load, or be blocked
  await page.waitForLoadState('networkidle')
  expect(violations).toEqual([])
})
