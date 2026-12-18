import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@/theme/tokens.css'
import '@/theme/fonts.css'
import '@/theme/reset.css'
import './index.css'
import '@/theme/scanlines.css'
import App from '@/App'
import { parseRoute } from '@/router/route'

const container = document.getElementById('root')!

if (import.meta.env.DEV && window.location.pathname === '/dev/ui') {
  import('@/dev/UiPlayground').then(({ UiPlayground }) => {
    createRoot(container).render(
      <StrictMode>
        <UiPlayground />
      </StrictMode>,
    )
  })
} else {
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  )
  // /list comes built as HTML (scripts/prerender.ts): the app takes over
  // that page as it is. Everywhere else it starts from scratch
  const prerendered =
    parseRoute(window.location.pathname).name === 'list' &&
    container.firstElementChild !== null &&
    container.firstElementChild.tagName !== 'NOSCRIPT'
  if (prerendered) hydrateRoot(container, app)
  else createRoot(container).render(app)
}
