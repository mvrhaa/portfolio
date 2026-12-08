import { TASKBAR_HEIGHT } from '@/wm/geometry'
import type { WindowPlacement } from '@/wm/windowStore'

const GAP = 24
/** the icon grid takes the left edge of the desktop */
const ICONS_WIDTH = 232

/**
 * What is open on the first desktop of a visit: about.txt in the top right
 * corner and the terminal under it, both lined up on the right edge.
 */
export function defaultWindows(
  viewportWidth: number,
  viewportHeight: number,
): WindowPlacement[] {
  const rightAligned = (width: number) =>
    Math.max(0, viewportWidth - width - GAP)

  const about = { width: 440, height: 300 }

  const terminalWidth = Math.max(
    420,
    Math.min(760, viewportWidth - ICONS_WIDTH - GAP * 2),
  )
  const underAbout = GAP + about.height + GAP
  const bottom = viewportHeight - TASKBAR_HEIGHT - GAP
  const terminalHeight = Math.max(280, Math.min(480, bottom - underAbout))
  // on a short screen the terminal moves up over about.txt to stay whole
  const terminalY = Math.max(GAP, Math.min(underAbout, bottom - terminalHeight))

  return [
    {
      app: 'about.txt',
      layout: { ...about, x: rightAligned(about.width), y: GAP },
    },
    {
      app: 'terminal',
      layout: {
        width: terminalWidth,
        height: terminalHeight,
        x: rightAligned(terminalWidth),
        y: terminalY,
      },
    },
  ]
}
