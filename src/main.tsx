import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/theme/tokens.css'
import '@/theme/fonts.css'
import '@/theme/reset.css'
import './index.css'
import '@/theme/scanlines.css'
import App from '@/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
