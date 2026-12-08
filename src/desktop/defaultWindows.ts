import { TASKBAR_HEIGHT } from '@/wm/geometry'
import type { WindowLayout, WindowPlacement } from '@/wm/windowStore'

const GAP = 24
/** the icon grid takes the top left corner of the desktop */
const ICONS = { width: 232, height: 340 }

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

/**
 * What is open on the desktop after the boot: about.txt in the top right
 * corner with contact tucked under it, projects in the bottom left and the
 * terminal in the bottom right, in front. Measured on a 1680×998 screen
 * and pinned to the same edges on any other.
 */
export function defaultWindows(
  viewportWidth: number,
  viewportHeight: number,
): WindowPlacement[] {
  const deskBottom = viewportHeight - TASKBAR_HEIGHT
  const roomRightOfIcons = viewportWidth - ICONS.width - GAP

  const aboutWidth = Math.min(608, roomRightOfIcons)
  const about: WindowLayout = {
    width: aboutWidth,
    height: 228,
    x: Math.max(ICONS.width, viewportWidth - GAP - aboutWidth),
    y: GAP,
  }

  const contact: WindowLayout = {
    width: aboutWidth,
    // one row of links: a title bar, the padding and a line
    height: 96,
    x: Math.max(ICONS.width, about.x - 118),
    y: about.y + about.height,
  }

  const terminalWidth = Math.min(760, roomRightOfIcons - 33)
  const terminalHeight = clamp(
    deskBottom - 12 - (contact.y + contact.height + 16),
    420,
    480,
  )
  const terminal: WindowLayout = {
    width: terminalWidth,
    height: terminalHeight,
    x: Math.max(ICONS.width, viewportWidth - 57 - terminalWidth),
    y: Math.max(0, deskBottom - 12 - terminalHeight),
  }

  const projectsHeight = clamp(deskBottom - 62 - ICONS.height, 280, 480)
  const projects: WindowLayout = {
    width: clamp(terminal.x - 88 - 55, 420, 720),
    height: projectsHeight,
    x: 55,
    y: Math.max(0, deskBottom - 62 - projectsHeight),
  }

  // opened in this order, so the terminal ends up in front and active
  return [
    { app: 'about.txt', layout: about },
    { app: 'contact', layout: contact },
    { app: 'projects', layout: projects },
    { app: 'terminal', layout: terminal },
  ]
}
