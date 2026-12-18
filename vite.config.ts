import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig } from 'vitest/config'
import { demosServer } from './scripts/demos-server.ts'
import { contentPlugin } from './scripts/content-plugin.ts'
import { previewPages } from './scripts/preview-pages.ts'
import { cspPlugin } from './scripts/csp.ts'
import { readFileSync } from 'node:fs'
import { buildInfo, lighthouseBudgets } from './scripts/build-info.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    contentPlugin(),
    demosServer(),
    previewPages(),
    cspPlugin(),
  ],
  define: {
    __BUILD__: JSON.stringify({
      ...buildInfo(),
      budgets: lighthouseBudgets(readFileSync('lighthouserc.json', 'utf8')),
    }),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // e2e/ is Playwright's, run with npm run test:e2e
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
