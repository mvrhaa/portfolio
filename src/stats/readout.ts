import type { Stats } from '@/content/schema'
import type { Points } from './points'
import { formatDayTime, formatRange, wallClock } from './time'
import { totals } from './summary'
import { laneLabel } from './views/lanes'

/** how close the pointer has to be to a point to read it */
export const HOVER_RADIUS = 8

/**
 * Finds the points near a spot fast: the box is cut into cells the size of
 * the hover radius, and only the cells around the pointer are searched.
 */
export function pointGrid(positions: Float32Array, cell = HOVER_RADIUS) {
  const cells = new Map<string, number[]>()
  const keyOf = (x: number, y: number) =>
    `${Math.floor(x / cell)}:${Math.floor(y / cell)}`
  for (let i = 0; i < positions.length / 2; i++) {
    const key = keyOf(positions[2 * i], positions[2 * i + 1])
    const list = cells.get(key)
    if (list) list.push(i)
    else cells.set(key, [i])
  }

  /** The point nearest to x, y within the hover radius, or -1. */
  return (x: number, y: number): number => {
    const cx = Math.floor(x / cell)
    const cy = Math.floor(y / cell)
    let best = -1
    let bestDistance = HOVER_RADIUS ** 2
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (const i of cells.get(`${cx + dx}:${cy + dy}`) ?? []) {
          const distance =
            (positions[2 * i] - x) ** 2 + (positions[2 * i + 1] - y) ** 2
          if (distance <= bestDistance) {
            bestDistance = distance
            best = i
          }
        }
      }
    }
    return best
  }
}

/** dec 07 14:32 · boot/ · .ts · +120 −4: the change a point belongs to */
export function readout(stats: Stats, points: Points, index: number): string {
  const [minute, changes] = stats.commits[points.commit[index]]
  const [folder, type, added, removed] = changes[points.change[index]]
  return [
    formatDayTime(wallClock(stats)(minute)),
    stats.folders[folder],
    laneLabel(stats.types[type]),
    `+${added} −${removed}`,
  ].join(' · ')
}

/**
 * The picture in words, for whoever cannot see it: totals, the folders
 * with the most lines, the busiest hour and the busiest day.
 */
export function describeStats(stats: Stats): string {
  const { commits, added, removed } = totals(stats)
  const clock = wallClock(stats)

  const folderLines = new Array<number>(stats.folders.length).fill(0)
  const hourCommits = new Array<number>(24).fill(0)
  const dayCommits = new Map<string, number>()
  for (const [minute, changes] of stats.commits) {
    const date = clock(minute)
    hourCommits[date.getUTCHours()]++
    const day = formatDayTime(date).slice(0, 6)
    dayCommits.set(day, (dayCommits.get(day) ?? 0) + 1)
    for (const [folder, , plus, minus] of changes) {
      folderLines[folder] += plus + minus
    }
  }

  const topFolders = folderLines
    .map((lines, folder) => ({ lines, name: stats.folders[folder] }))
    .sort((a, b) => b.lines - a.lines)
    .slice(0, 3)
    .map(({ name, lines }) => `${name} ${lines} lines`)
  const hour = hourCommits.indexOf(Math.max(...hourCommits))
  const [day, dayCount] = [...dayCommits.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0]
  const first = clock(stats.commits[0][0])
  const last = clock(stats.commits[stats.commits.length - 1][0])
  const pad = (value: number) => String(value).padStart(2, '0')

  return [
    `${commits} commits, ${formatRange(first, last)}.`,
    `${added + removed} lines changed: ${added} added, ${removed} removed.`,
    `Most changed folders: ${topFolders.join(', ')}.`,
    `Busiest hour: ${pad(hour)}:00 to ${pad((hour + 1) % 24)}:00.`,
    `Busiest day: ${day}, ${dayCount} ${dayCount === 1 ? 'commit' : 'commits'}.`,
  ].join(' ')
}
