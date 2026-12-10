import type { Stats } from '@/content/schema'
import type { Points } from '../points'
import { dayNumber, formatDay, wallClock } from '../time'
import type { Guide, Layout } from './types'

const TAU = Math.PI * 2
/** room outside the dial for the hour labels */
const LABEL_ROOM = 26
/** the empty middle, as a share of the radius */
const HOLE = 0.26
/** a ring needs this many pixels to get its own date label */
const LABEL_GAP = 11

/**
 * clock: when in the day the work happened. The dial is 24 hours with
 * midnight at the top; every day with commits is a ring, the oldest inside.
 * A commit's points gather around its hour, a thread links each commit to
 * the next.
 */
export function clockLayout(
  stats: Stats,
  points: Points,
  width: number,
  height: number,
): Layout {
  const cx = width / 2
  const cy = height / 2
  const radius = Math.max(8, Math.min(width, height) / 2 - LABEL_ROOM)
  const inner = radius * HOLE

  const clock = wallClock(stats)
  const commitDates = stats.commits.map(([minute]) => clock(minute))
  const days = [...new Set(commitDates.map(dayNumber))].sort((a, b) => a - b)
  const ringOf = new Map(days.map((day, index) => [day, index]))
  const band = (radius - inner) / days.length

  const angleOf = (date: Date) =>
    ((date.getUTCHours() * 60 + date.getUTCMinutes()) / 1440) * TAU
  const at = (angle: number, r: number) => [
    cx + r * Math.sin(angle),
    cy - r * Math.cos(angle),
  ]

  // points per commit decide how wide its wedge is; the added ones take
  // the outer part of the ring, the removed ones the inner part
  const sizes = new Uint32Array(stats.commits.length)
  const removed = new Uint32Array(stats.commits.length)
  for (let i = 0; i < points.count; i++) {
    sizes[points.commit[i]]++
    removed[points.commit[i]] += points.removed[i]
  }

  const positions = new Float32Array(points.count * 2)
  for (let i = 0; i < points.count; i++) {
    const commit = points.commit[i]
    const date = commitDates[commit]
    const spread = Math.min(
      0.35,
      Math.max(0.02, Math.sqrt(sizes[commit]) * 0.007),
    )
    const angle = angleOf(date) + (points.seed[i] - 0.5) * spread
    const ring = ringOf.get(dayNumber(date)) ?? 0
    const share = removed[commit] / sizes[commit]
    const depth = points.removed[i]
      ? share * points.seed2[i]
      : share + (1 - share) * points.seed2[i]
    const r = inner + band * (ring + 0.1 + 0.8 * depth)
    const [x, y] = at(angle, r)
    positions[2 * i] = x
    positions[2 * i + 1] = y
  }

  const guides: Guide[] = []
  const ringStep = Math.max(1, Math.ceil(LABEL_GAP / band))
  for (let ring = 0; ring <= days.length; ring += ringStep) {
    guides.push({
      kind: 'circle',
      x: cx,
      y: cy,
      r: inner + band * ring,
      dashed: ring < days.length,
    })
  }
  guides.push({ kind: 'circle', x: cx, y: cy, r: radius })

  for (let hour = 0; hour < 24; hour++) {
    const angle = (hour / 24) * TAU
    const major = hour % 6 === 0
    guides.push({
      kind: 'line',
      path: [...at(angle, radius), ...at(angle, radius + (major ? 7 : 4))],
    })
    const [x, y] = at(angle, radius + 16)
    guides.push({
      kind: 'text',
      x,
      y,
      text: major
        ? `${String(hour).padStart(2, '0')}:00`
        : String(hour).padStart(2, '0'),
      align: 'center',
      baseline: 'middle',
      strong: major,
    })
  }

  // the newest day is the outer ring: its label goes highest
  days.forEach((day, ring) => {
    if ((days.length - 1 - ring) % ringStep !== 0) return
    guides.push({
      kind: 'text',
      x: cx,
      y: cy - (inner + band * (ring + 0.5)),
      text: formatDay(new Date(day * 86_400_000)),
      align: 'center',
      baseline: 'middle',
    })
  })

  const thread: number[] = []
  for (const date of commitDates) {
    const ring = ringOf.get(dayNumber(date)) ?? 0
    thread.push(...at(angleOf(date), inner + band * (ring + 0.5)))
  }
  if (thread.length >= 4)
    guides.unshift({ kind: 'line', path: thread, faint: true })

  return { positions, guides }
}
