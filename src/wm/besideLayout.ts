import { TASKBAR_HEIGHT } from './geometry'
import type { WindowLayout } from './windowStore'

const GAP = 16

/**
 * Where a window of size opens next to another one: on whichever side has
 * room, top edges in line; in the middle of the desktop without one.
 */
export function besideLayout(
  beside: WindowLayout | undefined,
  size: Pick<WindowLayout, 'width' | 'height'>,
  viewportWidth: number,
  viewportHeight: number,
): WindowLayout {
  const deskBottom = viewportHeight - TASKBAR_HEIGHT
  const width = Math.min(size.width, viewportWidth)
  const height = Math.min(size.height, deskBottom)

  if (!beside) {
    return {
      width,
      height,
      x: Math.round((viewportWidth - width) / 2),
      y: Math.max(0, Math.round((deskBottom - height) / 2)),
    }
  }

  const left = beside.x - GAP - width
  const right = beside.x + beside.width + GAP
  const x =
    left >= 0
      ? left
      : right + width <= viewportWidth
        ? right
        : Math.max(0, viewportWidth - width)
  const y = Math.max(0, Math.min(beside.y, deskBottom - height))
  return { width, height, x, y }
}
