import type { Stats } from '@/content/schema'
import type { Points } from '../points'
import type { Guide, Layout } from './types'

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
/** room around the bubbles, in pixels */
const MARGIN = 14
/** room under a bubble for its name and size */
const LABEL_ROOM = 28
/** a bubble at least this big holds its label inside */
const LABEL_INSIDE = 42
/** directions tried around every bubble when placing the next one */
const DIRECTIONS = 48

type Bubble = { x: number; y: number; r: number }

/**
 * Packs circles tightly, the biggest first: each one goes to the free spot
 * next to an earlier one that is closest to the middle. Distance counts
 * less across, so the pile spreads to the shape of the box.
 */
export function packCircles(
  radii: readonly number[],
  gap: number,
  aspect = 1,
): Bubble[] {
  const order = radii
    .map((r, index) => ({ r, index }))
    .sort((a, b) => b.r - a.r || a.index - b.index)
  const placed: (Bubble & { index: number })[] = []

  for (const { r, index } of order) {
    if (placed.length === 0) {
      placed.push({ x: 0, y: 0, r, index })
      continue
    }

    let best: Bubble | undefined
    let bestScore = Infinity
    for (const other of placed) {
      const distance = other.r + r + gap
      for (let k = 0; k < DIRECTIONS; k++) {
        const angle = (k / DIRECTIONS) * Math.PI * 2
        const x = other.x + distance * Math.cos(angle)
        const y = other.y + distance * Math.sin(angle)
        const free = placed.every(
          (p) => Math.hypot(p.x - x, p.y - y) >= p.r + r + gap - 1e-6,
        )
        if (!free) continue
        const score = Math.hypot(x / aspect, y)
        if (score < bestScore) {
          bestScore = score
          best = { x, y, r }
        }
      }
    }
    placed.push({ ...best!, index })
  }

  return placed
    .sort((a, b) => a.index - b.index)
    .map(({ x, y, r }) => ({ x, y, r }))
}

/** 351, 4.9k, 12k */
function shortCount(value: number): string {
  if (value < 1000) return String(value)
  const thousands = value / 1000
  return `${thousands < 10 ? thousands.toFixed(1) : Math.round(thousands)}k`
}

/**
 * modules: where the code lives. A bubble per folder, its area the lines
 * changed in it; the points fill it in a spiral, the oldest in the middle.
 */
export function modulesLayout(
  stats: Stats,
  points: Points,
  width: number,
  height: number,
): Layout {
  const folders = stats.folders.length
  const counts = new Uint32Array(folders)
  for (let i = 0; i < points.count; i++) counts[points.folder[i]]++
  const lines = new Array<number>(folders).fill(0)
  for (const [, changes] of stats.commits) {
    for (const [folder, , added, removed] of changes) {
      lines[folder] += added + removed
    }
  }

  const radii = Array.from(counts, (count) => Math.sqrt(Math.max(1, count)))
  const boxWidth = Math.max(1, width - 2 * MARGIN)
  const boxHeight = Math.max(1, height - 2 * MARGIN - LABEL_ROOM)
  const aspect = boxWidth / boxHeight

  // the gap is in packing units: pack once to learn the scale, then again
  // with a gap that comes out as room for a label
  let gap = Math.max(...radii) * 0.15
  let bubbles = packCircles(radii, gap, aspect)
  let scale = fit(bubbles, boxWidth, boxHeight)
  gap = Math.max(gap, LABEL_ROOM / scale)
  bubbles = packCircles(radii, gap, aspect)
  scale = fit(bubbles, boxWidth, boxHeight)

  const bounds = boundsOf(bubbles)
  const offsetX = width / 2 - ((bounds.left + bounds.right) / 2) * scale
  const offsetY =
    (height - LABEL_ROOM) / 2 - ((bounds.top + bounds.bottom) / 2) * scale
  const placed = bubbles.map((bubble) => ({
    x: offsetX + bubble.x * scale,
    y: offsetY + bubble.y * scale,
    r: bubble.r * scale,
  }))

  const positions = new Float32Array(points.count * 2)
  const filled = new Uint32Array(folders)
  for (let i = 0; i < points.count; i++) {
    const folder = points.folder[i]
    const bubble = placed[folder]
    const j = filled[folder]++
    const r = bubble.r * 0.92 * Math.sqrt((j + 0.5) / counts[folder])
    const angle = j * GOLDEN_ANGLE
    positions[2 * i] = bubble.x + r * Math.cos(angle)
    positions[2 * i + 1] = bubble.y + r * Math.sin(angle)
  }

  const guides: Guide[] = []
  placed.forEach((bubble, folder) => {
    if (counts[folder] === 0) return
    const inside = bubble.r >= LABEL_INSIDE
    const y = inside ? bubble.y + bubble.r * 0.45 : bubble.y + bubble.r + 6
    guides.push(
      {
        kind: 'circle',
        x: bubble.x,
        y: bubble.y,
        r: bubble.r + 2,
        dashed: true,
      },
      {
        kind: 'text',
        x: bubble.x,
        y,
        text: stats.folders[folder],
        align: 'center',
        baseline: 'top',
        strong: true,
      },
      {
        kind: 'text',
        x: bubble.x,
        y: y + 12,
        text: `${shortCount(lines[folder])} lines`,
        align: 'center',
        baseline: 'top',
      },
    )
  })

  return { positions, guides }
}

function boundsOf(bubbles: readonly Bubble[]) {
  return {
    left: Math.min(...bubbles.map((b) => b.x - b.r)),
    right: Math.max(...bubbles.map((b) => b.x + b.r)),
    top: Math.min(...bubbles.map((b) => b.y - b.r)),
    bottom: Math.max(...bubbles.map((b) => b.y + b.r)),
  }
}

/** The scale that fits the packed bubbles in the box. */
function fit(bubbles: readonly Bubble[], width: number, height: number) {
  const bounds = boundsOf(bubbles)
  return Math.min(
    width / Math.max(1e-6, bounds.right - bounds.left),
    height / Math.max(1e-6, bounds.bottom - bounds.top),
  )
}
