import type { WindowPlacement } from '@/wm/windowStore'

const GAP = 24
/** the icon grid takes the left edge of the desktop */
const ICONS_WIDTH = 232

/**
 * What is open on the first desktop of a visit: about.txt on the right and
 * the terminal in front of it, typing whoami.
 */
export function defaultWindows(
  viewportWidth: number,
  viewportHeight: number,
): WindowPlacement[] {
  const fitX = (x: number, width: number) =>
    Math.max(0, Math.min(x, viewportWidth - width - GAP))

  const about = { width: 440, height: 300 }
  const aboutX = fitX(viewportWidth - about.width - GAP, about.width)

  const terminalWidth = Math.max(560, Math.min(760, aboutX - ICONS_WIDTH - GAP))
  const terminalHeight = Math.max(
    320,
    Math.min(480, viewportHeight - 40 - GAP * 3),
  )

  return [
    { app: 'about.txt', layout: { ...about, x: aboutX, y: GAP } },
    {
      app: 'terminal',
      layout: {
        width: terminalWidth,
        height: terminalHeight,
        x: fitX(ICONS_WIDTH, terminalWidth),
        y: GAP,
      },
    },
  ]
}
