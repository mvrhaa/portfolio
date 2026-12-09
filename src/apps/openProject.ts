import { projects } from '@/content/registry'
import { useWindowStore, type WindowLayout } from '@/wm/windowStore'
import { caseLayout, centeredCaseLayout } from './caseLayout'

/** The project a card window shows, from its props. */
export function projectSlug(props?: Record<string, unknown>): string {
  return typeof props?.slug === 'string' ? props.slug : ''
}

/** Whether the card shows the full case rather than the short card. */
export function isFullCase(props?: Record<string, unknown>): boolean {
  return props?.full === true
}

/**
 * Shows a project in the project card. There is one card: when it is
 * already open it switches to this project, in the same view, and comes to
 * the front. A new card opens next to the window it was asked from, or in
 * the middle of the desktop.
 */
export function openProject(slug: string, from?: WindowLayout) {
  const { windows, openWindow } = useWindowStore.getState()
  const { innerWidth, innerHeight } = globalThis
  const card = windows.find((window) => window.app === 'project')
  const props = isFullCase(card?.props) ? { slug, full: true } : { slug }
  const layout = from
    ? caseLayout(from, innerWidth, innerHeight)
    : centeredCaseLayout(innerWidth, innerHeight)
  return openWindow('project', props, layout)
}

/**
 * Turns the card into the full case, in a window over the whole desktop,
 * or back into the short card in the window it had before.
 */
export function showFullCase(slug: string, full: boolean) {
  const { openWindow, toggleMaximizeWindow } = useWindowStore.getState()
  const id = openWindow('project', full ? { slug, full } : { slug })
  const card = useWindowStore
    .getState()
    .windows.find((window) => window.id === id)
  if (card && card.maximized !== full) toggleMaximizeWindow(id)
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
