import { findProject } from '@/content/registry'
import { about } from '@/content/texts'
import { SITE_NAME } from '@/site'
import type { Route } from './route'

/** What the browser tab and a bookmark of an address say. */
export function routeTitle(route: Route): string {
  if (route.name === 'list')
    return `${about.name} — all projects · ${SITE_NAME}`
  if (route.name === 'project') {
    const project = findProject(route.slug)
    if (project) return `${project.title} — ${about.name} · ${SITE_NAME}`
  }
  return `${about.name} — portfolio · ${SITE_NAME}`
}
