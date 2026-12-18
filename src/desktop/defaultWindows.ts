import { TASKBAR_HEIGHT } from '@/wm/geometry'
import type { WindowLayout, WindowPlacement } from '@/wm/windowStore'

const GAP = 24
/** the icon grid takes the top left corner of the desktop: 2 × 3 icons */
const ICONS = { width: 232, height: 340 }

/** after the boot the windows open one by one, like apps starting */
const LAUNCH_ORDER = [
  'terminal',
  'about.txt',
  'contact',
  'achievements.txt',
  'projects',
]
const FIRST_LAUNCH_MS = 150
const LAUNCH_STEP_MS = 260

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max))

/**
 * What is open on the desktop after the boot: about.txt in the top right
 * corner with contact tucked into its bottom, achievements.txt to its left
 * resting on the terminal, the terminal in the bottom right and projects in
 * the bottom left. Measured on a 1680×969 screen and pinned to the same
 * edges on any other.
 */
export function defaultWindows(
  viewportWidth: number,
  viewportHeight: number,
): WindowPlacement[] {
  const deskBottom = viewportHeight - TASKBAR_HEIGHT
  const roomRightOfIcons = viewportWidth - ICONS.width - GAP
  const fromRight = (gap: number, width: number) =>
    Math.max(ICONS.width, viewportWidth - gap - width)

  const aboutWidth = Math.min(429, roomRightOfIcons)
  const about: WindowLayout = {
    width: aboutWidth,
    height: 393,
    x: fromRight(13, aboutWidth),
    y: 15,
  }

  // one row of links: a title bar, the padding and a line
  const contact: WindowLayout = {
    width: 377,
    height: 96,
    x: fromRight(26, 377),
    y: about.y + about.height - 62,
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

  // as wide as about.txt, its right edge against about.txt and its bottom
  // edge on the terminal's title bar
  const achievementsWidth = Math.min(429, roomRightOfIcons)
  const achievementsHeight = 343
  const achievements: WindowLayout = {
    width: achievementsWidth,
    height: achievementsHeight,
    x: Math.max(ICONS.width, about.x - achievementsWidth),
    y: Math.max(0, terminal.y - achievementsHeight),
  }

  const projectsX = 27
  const projectsHeight = clamp(deskBottom - 84 - ICONS.height - 11, 280, 494)
  const projects: WindowLayout = {
    width: clamp(achievements.x - 34 - projectsX, 420, 748),
    height: projectsHeight,
    x: projectsX,
    y: Math.max(0, deskBottom - 84 - projectsHeight),
  }

  // contact opens last so it lies over the terminal's title bar, as it was
  // placed; the terminal is still the active window, typing its whoami.
  // This is the stacking order: the order they show up in is LAUNCH_ORDER
  const placements: WindowPlacement[] = [
    { app: 'about.txt', layout: about },
    { app: 'achievements.txt', layout: achievements },
    { app: 'projects', layout: projects },
    { app: 'terminal', layout: terminal, active: true },
    { app: 'contact', layout: contact },
  ]
  return placements.map((placement) => ({
    ...placement,
    launchDelay:
      FIRST_LAUNCH_MS + LAUNCH_ORDER.indexOf(placement.app) * LAUNCH_STEP_MS,
  }))
}
