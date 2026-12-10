import type { Stats } from '@/content/schema'
import type { Points } from '../points'
import { timeAxis, timeAxisGuides } from './timeAxis'
import type { Layout } from './types'

/** the width of one column of points */
const BIN = 3
/** the most vertical room a point gets */
const MAX_STEP = 2.6

/**
 * timeline: the bursts of work. Time runs left to right with the pauses
 * folded; added lines stack up from the middle line, removed lines hang
 * down from it. A big commit spreads over a few columns so its spike
 * keeps a readable shape.
 */
export function timelineLayout(
  stats: Stats,
  points: Points,
  width: number,
  height: number,
): Layout {
  const left = 12
  const right = Math.max(left + 1, width - 12)
  const top = 14
  const bottom = Math.max(top + 1, height - 36)
  const axis = timeAxis(stats, left, right)
  const bins = Math.max(1, Math.floor((right - left) / BIN))

  const sizes = new Uint32Array(stats.commits.length)
  for (let i = 0; i < points.count; i++) sizes[points.commit[i]]++

  const up = new Uint32Array(bins)
  const down = new Uint32Array(bins)
  const placed = new Uint32Array(stats.commits.length)
  const binOf = new Uint32Array(points.count)
  const stackOf = new Uint32Array(points.count)

  for (let i = 0; i < points.count; i++) {
    const commit = points.commit[i]
    const columns = Math.max(1, Math.round(Math.sqrt(sizes[commit]) / 3))
    const centre = Math.floor((axis.x(points.minute[i]) - left) / BIN)
    const column = placed[commit]++ % columns
    const bin = Math.min(
      bins - 1,
      Math.max(0, centre - Math.floor(columns / 2) + column),
    )
    const stack = points.removed[i] ? down : up
    binOf[i] = bin
    stackOf[i] = stack[bin]++
  }

  const highest = Math.max(1, ...up)
  const deepest = Math.max(1, ...down)
  const share = Math.min(0.8, Math.max(0.35, highest / (highest + deepest)))
  const baseline = top + (bottom - top) * share
  const step = Math.min(
    MAX_STEP,
    (baseline - top) / highest,
    (bottom - baseline) / deepest,
  )

  const positions = new Float32Array(points.count * 2)
  for (let i = 0; i < points.count; i++) {
    const offset = (stackOf[i] + 0.5) * step
    positions[2 * i] = left + (binOf[i] + 0.2 + 0.6 * points.seed[i]) * BIN
    positions[2 * i + 1] = points.removed[i]
      ? baseline + offset
      : baseline - offset
  }

  return {
    positions,
    guides: [
      {
        kind: 'line',
        path: [left, baseline, right, baseline],
        dashed: true,
      },
      ...timeAxisGuides(stats, axis, bottom + 14),
    ],
  }
}
