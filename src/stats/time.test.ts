import { describe, expect, it } from 'vitest'
import {
  formatCount,
  formatDay,
  formatDayTime,
  formatRange,
  offsetMinutes,
  wallClock,
} from './time'

const at = (iso: string) => new Date(iso)

describe('time', () => {
  it('reads the time zone offset of a date', () => {
    expect(offsetMinutes('2026-12-06T12:59:56+01:00')).toBe(60)
    expect(offsetMinutes('2026-06-01T08:00:00-04:30')).toBe(-270)
    expect(offsetMinutes('2026-12-06T12:59:56Z')).toBe(0)
  })

  it('tells the time where the first commit was made', () => {
    const clock = wallClock({ from: '2026-12-06T12:59:56+01:00' })
    expect(formatDayTime(clock(0))).toBe('dec 06 12:59')
    expect(formatDayTime(clock(12 * 60))).toBe('dec 07 00:59')
  })

  it('formats days and ranges of days', () => {
    expect(formatDay(at('2026-12-06T23:00:00Z'))).toBe('dec 06')
    expect(formatRange(at('2026-12-06T10:00Z'), at('2026-12-09T10:00Z'))).toBe(
      '06–09 dec',
    )
    expect(formatRange(at('2026-11-28T10:00Z'), at('2026-12-09T10:00Z'))).toBe(
      '28 nov – 09 dec',
    )
    expect(formatRange(at('2025-12-28T10:00Z'), at('2026-01-09T10:00Z'))).toBe(
      '28 dec 2025 – 09 jan 2026',
    )
    expect(formatRange(at('2026-12-06T10:00Z'), at('2026-12-06T18:00Z'))).toBe(
      '06 dec',
    )
  })

  it('groups the thousands of big numbers', () => {
    expect(formatCount(14903)).toBe('14\u00a0903')
    expect(formatCount(1234567)).toBe('1\u00a0234\u00a0567')
    expect(formatCount(76)).toBe('76')
  })
})
