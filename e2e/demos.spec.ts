import { expect, test } from '@playwright/test'

test('a video demo plays from the card', async ({ page }) => {
  await page.goto('/p/lod-qaoa')

  const card = page.getByRole('dialog', { name: 'lod-qaoa — case' })
  await card.getByRole('button', { name: 'run demo' }).click()

  const demo = page.getByRole('dialog', { name: 'lod-qaoa — demo' })
  const video = demo.getByLabel('recording of lod-qaoa')
  await expect(video).toHaveAttribute('src', '/demos/lod-qaoa/demo.webm')
  await expect
    .poll(() => video.evaluate((element: HTMLVideoElement) => element.muted))
    .toBe(true)
  await expect(
    page.getByRole('button', { name: 'lod-qaoa — demo' }),
  ).toBeVisible()
})

test('a demo whose files are not there says so', async ({ page }) => {
  await page.route('**/demos/lod-qaoa/demo.webm', (route) =>
    route.fulfill({ status: 404, body: 'not found' }),
  )
  await page.goto('/p/lod-qaoa')
  await page.getByRole('button', { name: 'run demo' }).click()

  const demo = page.getByRole('dialog', { name: 'lod-qaoa — demo' })
  await expect(demo.getByRole('status')).toContainText('demo unavailable')
  await expect(demo.getByRole('status')).toContainText(
    'its files are not on this server',
  )
})

test('the demo window follows the card to another project', async ({
  page,
}) => {
  await page.goto('/p/osint-recon')
  await page.getByRole('button', { name: 'run demo' }).click()

  const gallery = page.getByRole('dialog', { name: 'osint-recon — demo' })
  await expect(gallery.getByRole('img', { name: /^a new crawl/ })).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(gallery.getByText('2 / 5')).toBeVisible()

  // the card behind keeps its own run demo button for the project before
  const card = page.getByRole('dialog', { name: 'osint-recon — case' })
  await card.getByRole('button', { name: 'previous project' }).click()
  await page
    .getByRole('dialog', { name: 'lod-qaoa — case' })
    .getByRole('button', { name: 'run demo' })
    .click()

  await expect(
    page
      .getByRole('dialog', { name: 'lod-qaoa — demo' })
      .getByLabel('recording of lod-qaoa'),
  ).toBeVisible()
  await expect(page.getByRole('dialog', { name: /— demo$/ })).toHaveCount(1)
})
