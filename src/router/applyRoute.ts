import { openProject } from '@/apps/openProject'
import type { Route } from './route'

/** Opens what an address points at on the desktop. */
export function applyRoute(route: Route) {
  if (route.name === 'project') openProject(route.slug)
}
