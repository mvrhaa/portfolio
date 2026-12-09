import { openProject, projectSlug } from '@/apps/openProject'
import { useWindowStore, type DesktopWindow } from '@/wm/windowStore'
import type { Route } from './route'

/**
 * Makes the desktop show what an address points at: the card of a project,
 * or no card at all. The other windows stay as they are.
 */
export function applyRoute(route: Route) {
  if (route.name === 'project') {
    openProject(route.slug)
    return
  }

  const { windows, closeWindow } = useWindowStore.getState()
  const card = windows.find((window) => window.app === 'project')
  if (card) closeWindow(card.id)
}

/** The address of what the desktop shows: the open project card, if any. */
export function routeOfWindows(windows: readonly DesktopWindow[]): Route {
  const card = windows.find((window) => window.app === 'project')
  const slug = projectSlug(card?.props)
  return slug ? { name: 'project', slug } : { name: 'desktop' }
}
