import { expect, test } from '@playwright/test'

test('a web demo runs in a sandboxed iframe from the card', async ({
  page,
}) => {
  await page.goto('/p/project-1')

  const card = page.getByRole('dialog', { name: 'project-1 — case' })
  await card.getByRole('button', { name: 'run demo' }).click()

  const demo = page.getByRole('dialog', { name: 'project-1 — demo' })
  const frame = demo.getByTitle('live demo of project-1')
  await expect(frame).toHaveAttribute('sandbox', 'allow-scripts')
  await expect(
    demo.frameLocator('iframe').getByRole('button', { name: '[pause]' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'project-1 — demo' }),
  ).toBeVisible()
})

test('a demo that needs an api reads its fixtures from the sandbox', async ({
  page,
}) => {
  await page.goto('/p/project-2')
  await page.getByRole('button', { name: 'run demo' }).click()

  const frame = page
    .getByRole('dialog', { name: 'project-2 — demo' })
    .frameLocator('iframe')
  await expect(frame.getByText(/ssh: 40 failed logins/)).toBeVisible()
  await expect(frame.getByText('5 open · 2 high · 6 hosts')).toBeVisible()
})

test('a demo whose files are not there says so', async ({ page }) => {
  await page.route('**/demos/project-1/index.html', (route) =>
    route.fulfill({ status: 404, body: 'not found' }),
  )
  await page.goto('/p/project-1')
  await page.getByRole('button', { name: 'run demo' }).click()

  const demo = page.getByRole('dialog', { name: 'project-1 — demo' })
  await expect(demo.getByRole('status')).toContainText('demo unavailable')
  await expect(demo.getByRole('status')).toContainText(
    'its files are not on this server',
  )
  await expect(demo.locator('iframe')).toHaveCount(0)
})

test('the demo window follows the card to another project', async ({
  page,
}) => {
  await page.goto('/p/project-5')
  await page.getByRole('button', { name: 'run demo' }).click()

  const gallery = page.getByRole('dialog', { name: 'project-5 — demo' })
  await expect(
    gallery.getByRole('img', { name: 'events per hour over one day' }),
  ).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(gallery.getByText('2 / 3')).toBeVisible()

  // the card behind keeps its own run demo button for the next project
  const card = page.getByRole('dialog', { name: 'project-5 — case' })
  await card.getByRole('button', { name: 'next project' }).click()
  await page
    .getByRole('dialog', { name: 'project-6 — case' })
    .getByRole('button', { name: 'run demo' })
    .click()

  const component = page.getByRole('dialog', { name: 'project-6 — demo' })
  await expect(component.getByLabel('try a password')).toBeVisible()
  await expect(page.getByRole('dialog', { name: /— demo$/ })).toHaveCount(1)
})
