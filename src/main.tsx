import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/theme/tokens.css'
import '@/theme/fonts.css'
import '@/theme/reset.css'
import './index.css'
import '@/theme/scanlines.css'
import App from '@/App'

const root = createRoot(document.getElementById('root')!)

if (import.meta.env.DEV && window.location.pathname === '/dev/ui') {
  import('@/dev/UiPlayground').then(({ UiPlayground }) => {
    root.render(
      <StrictMode>
        <UiPlayground />
      </StrictMode>,
    )
  })
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
