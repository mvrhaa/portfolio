import { TASKBAR_HEIGHT } from '@/wm/geometry'
import { windowLayouts, type WindowLayout } from '@/wm/windowStore'

const GAP = 16

/**
 * Where a project card opens: to the right of the explorer it came from,
 * top edges in line, or against the right side of the screen when there is
 * no room next to it. It never hangs below the taskbar.
 */
export function caseLayout(
  explorer: WindowLayout,
  viewportWidth: number,
  viewportHeight: number,
): WindowLayout {
  const deskBottom = viewportHeight - TASKBAR_HEIGHT
  const width = Math.min(windowLayouts.project.width, viewportWidth)
  const height = Math.min(windowLayouts.project.height, deskBottom)
  const nextToIt = explorer.x + explorer.width + GAP
  const x =
    nextToIt + width <= viewportWidth
      ? nextToIt
      : Math.max(0, viewportWidth - width)
  const y = Math.max(0, Math.min(explorer.y, deskBottom - height))

  return { width, height, x, y }
}

/**
 * Where a card opens by itself, from a link to a project: in the middle of
 * the desktop, above the windows that open after the boot.
 */
export function centeredCaseLayout(
  viewportWidth: number,
  viewportHeight: number,
): WindowLayout {
  const deskHeight = viewportHeight - TASKBAR_HEIGHT
  const width = Math.min(windowLayouts.project.width, viewportWidth)
  const height = Math.min(windowLayouts.project.height, deskHeight)

  return {
    width,
    height,
    x: Math.round((viewportWidth - width) / 2),
    y: Math.round((deskHeight - height) / 2),
  }
}
