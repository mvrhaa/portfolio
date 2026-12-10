import type { Stats } from '@/content/schema'
import { formatCount, formatRange, wallClock } from './time'

export type StatsTotals = {
  commits: number
  added: number
  removed: number
  /** 06–09 dec */
  range: string
}

/** What the whole history adds up to. */
export function totals(stats: Stats): StatsTotals {
  let added = 0
  let removed = 0
  for (const [, changes] of stats.commits) {
    for (const change of changes) {
      added += change[2]
      removed += change[3]
    }
  }

  const clock = wallClock(stats)
  const first = clock(stats.commits[0][0])
  const last = clock(stats.commits[stats.commits.length - 1][0])
  return {
    commits: stats.commits.length,
    added,
    removed,
    range: formatRange(first, last),
  }
}

/** 76 commits · 14 903 lines · 06–09 dec */
export function summaryLine(stats: Stats): string {
  const { commits, added, removed, range } = totals(stats)
  return [
    `${formatCount(commits)} ${commits === 1 ? 'commit' : 'commits'}`,
    `${formatCount(added + removed)} lines`,
    range,
  ].join(' · ')
}
