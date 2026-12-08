export type DesktopApp = {
  id: string
  label: string
  glyph: string
  /** a folder lists other things, everything else is a file */
  folder?: boolean
}

export const desktopApps: readonly DesktopApp[] = [
  { id: 'projects', label: 'projects/', glyph: '[]', folder: true },
  { id: 'experience', label: 'experience/', glyph: '[]', folder: true },
  { id: 'about.txt', label: 'about.txt', glyph: '[]' },
  { id: 'terminal', label: 'terminal', glyph: '>_' },
  { id: 'contact', label: 'contact', glyph: '[]' },
  { id: 'achievements.txt', label: 'achievements.txt', glyph: '[]' },
]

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
