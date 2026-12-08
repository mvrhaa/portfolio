import { TASKBAR_HEIGHT } from '@/wm/geometry'
import type { WindowLayout, WindowPlacement } from '@/wm/windowStore'

const GAP = 24
/** the icon grid takes the top left corner of the desktop */
const ICONS = { width: 232, height: 340 }

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

/**
 * What is open on the desktop after the boot: about.txt across the top
 * right with contact tucked into its bottom corner, achievements.txt next
 * to the icons, projects in the bottom left and the terminal in the bottom
 * right. Measured on a 1680×969 screen
 * and pinned to the same edges on any other.
 */
export function defaultWindows(
  viewportWidth: number,
  viewportHeight: number,
): WindowPlacement[] {
  const deskBottom = viewportHeight - TASKBAR_HEIGHT
  const roomRightOfIcons = viewportWidth - ICONS.width - GAP
  const fromRight = (gap: number, width: number) =>
    Math.max(ICONS.width, viewportWidth - gap - width)

  const aboutWidth = Math.min(831, roomRightOfIcons)
  const about: WindowLayout = {
    width: aboutWidth,
    height: 391,
    x: fromRight(14, aboutWidth),
    y: 0,
  }

  // one row of links: a title bar, the padding and a line
  const contact: WindowLayout = {
    width: 345,
    height: 96,
    x: fromRight(42, 345),
    y: about.y + about.height - 45,
  }

  const terminalWidth = Math.min(760, roomRightOfIcons)
  const terminalHeight = clamp(
    deskBottom - 18 - (contact.y + contact.height - 11),
    420,
    480,
  )
  const terminal: WindowLayout = {
    width: terminalWidth,
    height: terminalHeight,
    x: fromRight(11, terminalWidth),
    y: Math.max(0, deskBottom - 18 - terminalHeight),
  }

  const projectsHeight = clamp(deskBottom - 62 - ICONS.height, 280, 480)
  const projects: WindowLayout = {
    width: clamp(terminal.x - 88 - 55, 420, 720),
    height: projectsHeight,
    x: 55,
    y: Math.max(0, deskBottom - 62 - projectsHeight),
  }

  // for now in the free space between the icons and about.txt, above
  // projects, until it gets a place of its own
  const achievementsX = ICONS.width + GAP
  const achievements: WindowLayout = {
    width: clamp(about.x - achievementsX - GAP, 360, 560),
    height: clamp(projects.y - GAP * 2, 200, 400),
    x: achievementsX,
    y: GAP,
  }

  // contact opens last so it lies over the terminal's title bar, as it was
  // placed; the terminal is still the active window, typing its whoami
  return [
    { app: 'about.txt', layout: about },
    { app: 'achievements.txt', layout: achievements },
    { app: 'projects', layout: projects },
    { app: 'terminal', layout: terminal, active: true },
    { app: 'contact', layout: contact },
  ]
}
