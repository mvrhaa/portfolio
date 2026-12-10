import type { Stats } from '@/content/schema'

const MONTHS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
]

/** The time zone offset of an ISO date in minutes: +01:00 is 60, Z is 0. */
export function offsetMinutes(iso: string): number {
  const match = /([+-])(\d{2}):?(\d{2})$/.exec(iso)
  if (!match) return 0
  const minutes = Number(match[2]) * 60 + Number(match[3])
  return match[1] === '-' ? -minutes : minutes
}

/**
 * A clock on the wall where the work was done: minutes after the first
 * commit turned into a date whose UTC fields read as the local time of the
 * first commit. The site shows the same hours to every visitor.
 */
export function wallClock(stats: Pick<Stats, 'from'>) {
  const start = Date.parse(stats.from) + offsetMinutes(stats.from) * 60_000
  return (minutes: number) => new Date(start + minutes * 60_000)
}

const pad = (value: number) => String(value).padStart(2, '0')

/** dec 06 */
export function formatDay(date: Date): string {
  return `${MONTHS[date.getUTCMonth()]} ${pad(date.getUTCDate())}`
}

/** dec 06 12:19 */
export function formatDayTime(date: Date): string {
  return `${formatDay(date)} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`
}

/** 06–09 dec, 28 nov – 09 dec, or 28 dec 2025 – 09 jan 2026 */
export function formatRange(first: Date, last: Date): string {
  const day = (date: Date) => pad(date.getUTCDate())
  const month = (date: Date) => MONTHS[date.getUTCMonth()]
  const year = (date: Date) => date.getUTCFullYear()

  if (year(first) !== year(last)) {
    return `${day(first)} ${month(first)} ${year(first)} – ${day(last)} ${month(last)} ${year(last)}`
  }
  if (month(first) !== month(last)) {
    return `${day(first)} ${month(first)} – ${day(last)} ${month(last)}`
  }
  if (day(first) === day(last)) return `${day(first)} ${month(first)}`
  return `${day(first)}–${day(last)} ${month(first)}`
}

/** The day a wall-clock date falls on, as a number to group by. */
export function dayNumber(date: Date): number {
  return Math.floor(date.getTime() / 86_400_000)
}

/** 14 903, with a space that does not break */
export function formatCount(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
}
