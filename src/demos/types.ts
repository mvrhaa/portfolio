import type { ComponentType, LazyExoticComponent } from 'react'
import type { Project } from '@/content/schema'

export type Demo = Project['demo']
export type DemoType = Demo['type']

/** What every kind of demo is given: its project and its part of project.json. */
export type DemoProps<T extends DemoType = DemoType> = {
  slug: string
  demo: Extract<Demo, { type: T }>
  /** the demo window is the front one: arrows and keys are for the demo */
  active: boolean
}

export type Player<T extends DemoType> = LazyExoticComponent<
  ComponentType<DemoProps<T>>
>

/** A player for every kind of demo, each loaded only when one is run. */
export type Players = { [T in DemoType]?: Player<T> }
