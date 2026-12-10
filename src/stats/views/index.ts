import { clockLayout } from './clock'
import { lanesLayout } from './lanes'
import { modulesLayout } from './modules'
import { timelineLayout } from './timeline'
import type { View, ViewName } from './types'

/** Every view, in the order ← and → go through them. */
export const views: readonly View[] = [
  { name: 'clock', layout: clockLayout },
  { name: 'timeline', layout: timelineLayout },
  { name: 'modules', layout: modulesLayout },
  { name: 'lanes', layout: lanesLayout },
]

/** A view by name, or the first one for a name it does not know. */
export function findView(name: string | undefined): View {
  return views.find((view) => view.name === name) ?? views[0]
}

export type { ViewName }
