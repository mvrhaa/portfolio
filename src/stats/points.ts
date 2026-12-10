import type { Stats } from '@/content/schema'

/** Past this many points the lines per point go up, not the points. */
export const MAX_POINTS = 10_000

/** How many changed lines one point stands for: 2, or more for a big history. */
export function linesPerPoint(totalLines: number): number {
  return Math.max(2, Math.ceil(totalLines / MAX_POINTS))
}

/**
 * Every point of a history, one array per field so thousands of them stay
 * cheap: point i is minute[i], folder[i], type[i]… Points go commit by
 * commit, oldest first, the added lines of a change before its removed ones.
 */
export type Points = {
  count: number
  linesPerPoint: number
  /** minutes after the first commit */
  minute: Float32Array
  /** index into stats.commits */
  commit: Uint32Array
  /** index of the change inside its commit */
  change: Uint16Array
  folder: Uint16Array
  type: Uint16Array
  /** 1 for a removed line, 0 for an added one */
  removed: Uint8Array
  /** two fixed random numbers in [0, 1) per point, to scatter it in a view */
  seed: Float32Array
  seed2: Float32Array
  /** one more, for how late it leaves when the view changes */
  delay: Float32Array
}

/** A small seeded generator: the same history gives the same picture. */
export function random(seed = 0x5eed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

export function buildPoints(stats: Stats): Points {
  let total = 0
  for (const [, changes] of stats.commits) {
    for (const change of changes) total += change[2] + change[3]
  }
  const lines = linesPerPoint(total)

  let count = 0
  for (const [, changes] of stats.commits) {
    for (const change of changes) {
      count += Math.ceil(change[2] / lines) + Math.ceil(change[3] / lines)
    }
  }

  const points: Points = {
    count,
    linesPerPoint: lines,
    minute: new Float32Array(count),
    commit: new Uint32Array(count),
    change: new Uint16Array(count),
    folder: new Uint16Array(count),
    type: new Uint16Array(count),
    removed: new Uint8Array(count),
    seed: new Float32Array(count),
    seed2: new Float32Array(count),
    delay: new Float32Array(count),
  }

  const next = random()
  let i = 0
  stats.commits.forEach(([minute, changes], commit) => {
    changes.forEach(([folder, type, added, removed], change) => {
      const addedPoints = Math.ceil(added / lines)
      const all = addedPoints + Math.ceil(removed / lines)
      for (let k = 0; k < all; k++, i++) {
        points.minute[i] = minute
        points.commit[i] = commit
        points.change[i] = change
        points.folder[i] = folder
        points.type[i] = type
        points.removed[i] = k < addedPoints ? 0 : 1
        points.seed[i] = next()
        points.seed2[i] = next()
        points.delay[i] = next()
      }
    })
  })

  return points
}
