import { lazy } from 'react'
import type { Players } from './types'

// every player is its own chunk: a visit that runs no demo loads none
export const players: Players = {
  iframe: lazy(() => import('./IframeDemo')),
  video: lazy(() => import('./VideoDemo')),
  terminal: lazy(() => import('./TerminalDemo')),
  gallery: lazy(() => import('./GalleryDemo')),
  component: lazy(() => import('./ComponentDemo')),
}
