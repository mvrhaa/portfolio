import type { WindowLayout } from './windowStore'

/** the taskbar along the bottom of the desktop */
export const TASKBAR_HEIGHT = 40

export const MIN_WINDOW_WIDTH = 320
/** a title bar and a line of the body, as small as a desktop OS allows */
export const MIN_WINDOW_HEIGHT = 64

/** The side or corner of a window being pulled, by compass point. */
export type Edge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

export const EDGES: readonly Edge[] = [
  'n',
  's',
  'e',
  'w',
  'ne',
  'nw',
  'se',
  'sw',
]

type Area = { width: number; height: number }

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

/**
 * Where a window ends up when one of its edges is pulled by dx, dy: a side
 * changes one dimension, a corner both. The opposite edge stays put, the
 * window keeps a minimum size and never leaves the desktop.
 */
export function resizeBounds(
  start: WindowLayout,
  edge: Edge,
  dx: number,
  dy: number,
  area: Area,
): WindowLayout {
  let { x, y, width, height } = start

  if (edge.includes('e')) {
    width = clamp(start.width + dx, MIN_WINDOW_WIDTH, area.width - start.x)
  }
  if (edge.includes('w')) {
    const right = start.x + start.width
    x = clamp(start.x + dx, 0, right - MIN_WINDOW_WIDTH)
    width = right - x
  }
  if (edge.includes('s')) {
    height = clamp(start.height + dy, MIN_WINDOW_HEIGHT, area.height - start.y)
  }
  if (edge.includes('n')) {
    const bottom = start.y + start.height
    y = clamp(start.y + dy, 0, bottom - MIN_WINDOW_HEIGHT)
    height = bottom - y
  }

  return { x, y, width, height }
}
