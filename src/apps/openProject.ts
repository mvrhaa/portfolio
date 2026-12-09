import { useWindowStore, type WindowLayout } from '@/wm/windowStore'
import { caseLayout } from './caseLayout'

/** The project a card window shows, from its props. */
export function projectSlug(props?: Record<string, unknown>): string {
  return typeof props?.slug === 'string' ? props.slug : ''
}

/**
 * Shows a project in the project card. There is one card: when it is
 * already open it switches to this project and comes to the front. A new
 * card opens next to the window it was asked from, if there is one.
 */
export function openProject(slug: string, from?: WindowLayout) {
  const layout =
    from && caseLayout(from, globalThis.innerWidth, globalThis.innerHeight)
  return useWindowStore.getState().openWindow('project', { slug }, layout)
}
