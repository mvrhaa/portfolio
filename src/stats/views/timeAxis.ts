import type { Stats } from '@/content/schema'
import { formatDayTime, wallClock } from '../time'
import type { Guide } from './types'

/** a pause longer than this, a night or a day off, is folded into // */
export const PAUSE_MINUTES = 180
/** the least time a run of work is drawn as, so one commit has some room */
const MIN_SPAN_MINUTES = 45
/** the width of a folded pause */
export const BREAK_WIDTH = 18
/** a label closer than this to the end of the one before is left out */
const LABEL_SPACING = 18
/** about how wide dec 06 12:59 is in the labels' font */
const LABEL_WIDTH = 78

type Segment = {
  start: number
  end: number
  x0: number
  x1: number
  /** minutes added on each side when the run is shorter than the least span */
  pad: number
}

export type TimeAxis = {
  /** where a minute after the first commit is, between left and right */
  x: (minute: number) => number
  segments: readonly Segment[]
}

/**
 * Time from left to right, with the pauses taken out: runs of work get
 * the width, every pause longer than three hours shrinks to a // mark.
 */
export function timeAxis(
  stats: Pick<Stats, 'commits'>,
  left: number,
  right: number,
): TimeAxis {
  const runs: { start: number; end: number }[] = []
  for (const [minute] of stats.commits) {
    const last = runs.at(-1)
    if (last && minute - last.end <= PAUSE_MINUTES) last.end = minute
    else runs.push({ start: minute, end: minute })
  }

  const spans = runs.map((run) =>
    Math.max(run.end - run.start, MIN_SPAN_MINUTES),
  )
  const total = spans.reduce((sum, span) => sum + span, 0)
  const room = Math.max(1, right - left - BREAK_WIDTH * (runs.length - 1))
  const scale = room / total

  let x = left
  const segments = runs.map((run, index) => {
    const width = spans[index] * scale
    const segment = {
      ...run,
      x0: x,
      x1: x + width,
      pad: (spans[index] - (run.end - run.start)) / 2,
    }
    x += width + BREAK_WIDTH
    return segment
  })

  return {
    segments,
    x: (minute) => {
      let segment = segments[0]
      for (const candidate of segments) {
        if (candidate.start > minute) break
        segment = candidate
      }
      return segment.x0 + (minute - segment.start + segment.pad) * scale
    },
  }
}

/**
 * The axis under a picture: a line under every run of work, // in every
 * pause, and the date and time where each run starts.
 */
export function timeAxisGuides(
  stats: Pick<Stats, 'from'>,
  axis: TimeAxis,
  y: number,
): Guide[] {
  const clock = wallClock(stats)
  const guides: Guide[] = []
  const end = axis.segments.at(-1)?.x1 ?? 0
  let lastLabelEnd = -Infinity

  axis.segments.forEach((segment, index) => {
    guides.push(
      { kind: 'line', path: [segment.x0, y, segment.x1, y] },
      { kind: 'line', path: [segment.x0, y - 3, segment.x0, y + 3] },
    )
    if (index > 0) {
      guides.push({
        kind: 'text',
        x: segment.x0 - BREAK_WIDTH / 2,
        y,
        text: '//',
        align: 'center',
        baseline: 'middle',
      })
    }
    // a label near the end keeps inside the picture, ending where the axis does
    const fits = segment.x0 + LABEL_WIDTH <= end
    const start = fits ? segment.x0 : end - LABEL_WIDTH
    if (start - lastLabelEnd >= LABEL_SPACING) {
      lastLabelEnd = start + LABEL_WIDTH
      guides.push({
        kind: 'text',
        x: fits ? segment.x0 : end,
        y: y + 8,
        text: formatDayTime(clock(segment.start)),
        align: fits ? 'left' : 'right',
        baseline: 'top',
      })
    }
  })
  return guides
}
