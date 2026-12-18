import { besideLayout } from '@/wm/besideLayout'
import {
  useWindowStore,
  windowLayouts,
  type WindowLayout,
} from '@/wm/windowStore'

/** The project a statistics window shows, from its props. */
export function statsSlug(props?: Record<string, unknown>): string {
  return typeof props?.slug === 'string' ? props.slug : ''
}

/** The view a statistics window was asked to open with, if any. */
export function statsView(props?: Record<string, unknown>): string | undefined {
  return typeof props?.view === 'string' ? props.view : undefined
}

/**
 * Where the statistics open: beside the project card, on whichever side
 * has room, top edges in line; in the middle of the desktop without one.
 */
export function statsLayout(
  card: WindowLayout | undefined,
  viewportWidth: number,
  viewportHeight: number,
): WindowLayout {
  return besideLayout(card, windowLayouts.stats, viewportWidth, viewportHeight)
}

/**
 * Opens the statistics of a project. There is one statistics window: when
 * it is open it switches to this project and comes to the front.
 */
export function openStats(slug: string, view?: string) {
  const { windows, openWindow } = useWindowStore.getState()
  const card = windows.find((window) => window.app === 'project')
  const layout = statsLayout(
    card && !card.maximized && !card.minimized ? card : undefined,
    globalThis.innerWidth,
    globalThis.innerHeight,
  )
  return openWindow('stats', view ? { slug, view } : { slug }, layout)
}

/** Shows another view in the statistics window of a project. */
export function showStatsView(slug: string, view: string) {
  return useWindowStore.getState().openWindow('stats', { slug, view })
}
