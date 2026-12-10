import type { Stats } from '@/content/schema'
import type { Points } from '../points'
import { timeAxis, timeAxisGuides } from './timeAxis'
import type { Guide, Layout } from './types'

/** the column on the left with the name of each lane */
const LABEL_WIDTH = 52
const OTHER = 'other'

/** .ts for a file type, other as it is */
export function laneLabel(type: string): string {
  return type === OTHER ? OTHER : `.${type}`
}

/**
 * lanes: when each kind of file changed. A lane per file type, time left
 * to right with the pauses folded like the timeline; a commit's points
 * scatter around its moment in every lane it touched.
 */
export function lanesLayout(
  stats: Stats,
  points: Points,
  width: number,
  height: number,
): Layout {
  const left = 12 + LABEL_WIDTH
  const right = Math.max(left + 1, width - 12)
  const top = 8
  const bottom = Math.max(top + 1, height - 36)
  const axis = timeAxis(stats, left + 6, right - 6)
  const lanes = stats.types.length
  const lane = (bottom - top) / lanes

  // how many points a commit has in each lane: more points, wider cloud
  const sizes = new Map<number, number>()
  const key = (commit: number, type: number) => commit * lanes + type
  for (let i = 0; i < points.count; i++) {
    const k = key(points.commit[i], points.type[i])
    sizes.set(k, (sizes.get(k) ?? 0) + 1)
  }

  const positions = new Float32Array(points.count * 2)
  for (let i = 0; i < points.count; i++) {
    const size = sizes.get(key(points.commit[i], points.type[i])) ?? 1
    const spread = Math.min(26, 2 + Math.sqrt(size) * 0.9)
    const x = axis.x(points.minute[i]) + (points.seed[i] - 0.5) * spread
    positions[2 * i] = Math.min(right, Math.max(left, x))
    positions[2 * i + 1] =
      top + lane * (points.type[i] + 0.12 + 0.76 * points.seed2[i])
  }

  const guides: Guide[] = []
  stats.types.forEach((type, index) => {
    const y = top + lane * index
    if (index > 0) {
      guides.push({ kind: 'line', path: [12, y, right, y], dashed: true })
    }
    guides.push({
      kind: 'text',
      x: 12,
      y: y + lane / 2,
      text: laneLabel(type),
      baseline: 'middle',
      strong: true,
    })
  })
  guides.push(...timeAxisGuides(stats, axis, bottom + 14))

  return { positions, guides }
}
