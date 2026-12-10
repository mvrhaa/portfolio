import type { Stats } from '@/content/schema'
import type { strings } from '@/strings'
import type { Points } from '../points'

/** What is drawn under the points: rings, axes, outlines and labels. */
export type Guide =
  | { kind: 'circle'; x: number; y: number; r: number; dashed?: boolean }
  | {
      kind: 'line'
      /** x1, y1, x2, y2… one polyline */
      path: number[]
      dashed?: boolean
      /** threads between commits are fainter than axes */
      faint?: boolean
    }
  | {
      kind: 'text'
      x: number
      y: number
      text: string
      align?: CanvasTextAlign
      baseline?: CanvasTextBaseline
      /** brighter, for the main labels */
      strong?: boolean
    }

export type Layout = {
  /** x, y of every point, in CSS pixels of the box */
  positions: Float32Array
  guides: Guide[]
}

/** clock, timeline…: one for every view named in strings.stats.views */
export type ViewName = keyof typeof strings.stats.views

/**
 * A way to place the points. Every view is a pure function of the
 * history and the size of the box, so the same input always draws the
 * same picture and a unit test can check where each point ends up.
 */
export type View = {
  name: ViewName
  layout: (
    stats: Stats,
    points: Points,
    width: number,
    height: number,
  ) => Layout
}
