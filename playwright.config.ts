import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const preview = `npm run preview -- --port ${PORT} --strictPort`
// a site that is already running, such as the container: no server here
const external = process.env.E2E_BASE_URL

/*
 * End-to-end tests click through the production build, served the way
 * nginx serves it: any unknown path gets index.html, so /p/<slug> works.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: external ?? `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /mobile\.spec\.ts$/,
    },
    {
      // a phone: a narrow screen with touch, where windows are sheets
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
      testMatch: /mobile\.spec\.ts$/,
    },
  ],
  webServer: external
    ? undefined
    : {
        // CI has just built dist/ in the step before; locally it is built here
        command: process.env.CI ? preview : `npm run build && ${preview}`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
