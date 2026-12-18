import { demoSlug } from '@/demos/openDemo'
import { statsSlug } from '@/stats/openStats'
import { strings } from '@/strings'
import { projectSlug } from './openProject'

export type DesktopApp = {
  id: string
  label: string
  glyph: string
  /** a folder lists other things, everything else is a file */
  folder?: boolean
  /** false: in the START menu and the terminal, without a desktop icon */
  onDesktop?: false
}

export const desktopApps: readonly DesktopApp[] = [
  { id: 'projects', label: 'projects/', glyph: '[]', folder: true },
  { id: 'experience', label: 'experience/', glyph: '[]', folder: true },
  { id: 'about.txt', label: 'about.txt', glyph: '[]' },
  { id: 'terminal', label: 'terminal', glyph: '>_' },
  { id: 'contact', label: 'contact', glyph: '[]' },
  { id: 'achievements.txt', label: 'achievements.txt', glyph: '[]' },
  { id: 'cv.pdf', label: 'cv.pdf', glyph: '[]', onDesktop: false },
  { id: 'now.json', label: 'now.json', glyph: '[]', onDesktop: false },
  { id: 'system.info', label: 'system.info', glyph: '[]', onDesktop: false },
]

/** The apps with an icon on the desktop, in the order of the icon grid. */
export const desktopIcons = desktopApps.filter((app) => app.onDesktop !== false)

/** What the title bar and the taskbar button of an app's window say. */
export function windowTitle(
  app: string,
  props?: Record<string, unknown>,
): string {
  if (app === 'projects') return strings.projects.title
  if (app === 'now.json') return strings.now.title
  if (app === 'project') {
    return `${projectSlug(props)} ${strings.project.titleSuffix}`
  }
  if (app === 'stats') return `${statsSlug(props)} ${strings.stats.titleSuffix}`
  if (app === 'demo') return `${demoSlug(props)} ${strings.demo.titleSuffix}`
  return app
}

/** Finds an app by what someone typed: 'about.txt', 'about', 'projects/'… */
export function resolveApp(name: string): DesktopApp | undefined {
  const wanted = name.trim().toLowerCase().replace(/\/+$/, '')
  if (!wanted) return undefined

  return desktopApps.find((app) =>
    [app.id, app.label.replace(/\/$/, ''), app.id.replace(/\.\w+$/, '')].some(
      (alias) => alias.toLowerCase() === wanted,
    ),
  )
}
