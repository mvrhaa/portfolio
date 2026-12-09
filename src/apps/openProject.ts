import { projects } from '@/content/registry'
import { useWindowStore, type WindowLayout } from '@/wm/windowStore'
import { caseLayout, centeredCaseLayout } from './caseLayout'

/** The project a card window shows, from its props. */
export function projectSlug(props?: Record<string, unknown>): string {
  return typeof props?.slug === 'string' ? props.slug : ''
}

/**
 * Shows a project in the project card. There is one card: when it is
 * already open it switches to this project and comes to the front. A new
 * card opens next to the window it was asked from, or in the middle of the
 * desktop.
 */
export function openProject(slug: string, from?: WindowLayout) {
  const { innerWidth, innerHeight } = globalThis
  const layout = from
    ? caseLayout(from, innerWidth, innerHeight)
    : centeredCaseLayout(innerWidth, innerHeight)
  return useWindowStore.getState().openWindow('project', { slug }, layout)
}

/**
 * The project step places away in the list, going round from the last to
 * the first and back; undefined for a slug that is not in the list.
 */
export function neighbourSlug(slug: string, step: number): string | undefined {
  const index = projects.findIndex((project) => project.slug === slug)
  if (index < 0) return undefined
  const count = projects.length
  return projects[(((index + step) % count) + count) % count].slug
}
