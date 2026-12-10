import { TASKBAR_HEIGHT } from '@/wm/geometry'
import {
  useWindowStore,
  windowLayouts,
  type WindowLayout,
} from '@/wm/windowStore'

const GAP = 16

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
  const deskBottom = viewportHeight - TASKBAR_HEIGHT
  const width = Math.min(windowLayouts.stats.width, viewportWidth)
  const height = Math.min(windowLayouts.stats.height, deskBottom)

  if (!card) {
    return {
      width,
      height,
      x: Math.round((viewportWidth - width) / 2),
      y: Math.max(0, Math.round((deskBottom - height) / 2)),
    }
  }

  const left = card.x - GAP - width
  const right = card.x + card.width + GAP
  const x =
    left >= 0
      ? left
      : right + width <= viewportWidth
        ? right
        : Math.max(0, viewportWidth - width)
  const y = Math.max(0, Math.min(card.y, deskBottom - height))
  return { width, height, x, y }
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
