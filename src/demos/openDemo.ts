import { besideLayout } from '@/wm/besideLayout'
import { useWindowStore, windowLayouts } from '@/wm/windowStore'

/** The project a demo window runs, from its props. */
export function demoSlug(props?: Record<string, unknown>): string {
  return typeof props?.slug === 'string' ? props.slug : ''
}

/**
 * Runs the demo of a project in the demo window, beside the project card.
 * There is one demo window: when it is open it switches to this project
 * and comes to the front.
 */
export function openDemo(slug: string) {
  const { windows, openWindow } = useWindowStore.getState()
  const card = windows.find((window) => window.app === 'project')
  const layout = besideLayout(
    card && !card.maximized && !card.minimized ? card : undefined,
    windowLayouts.demo,
    globalThis.innerWidth,
    globalThis.innerHeight,
  )
  return openWindow('demo', { slug }, layout)
}
