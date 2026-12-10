import { describe, expect, it } from 'vitest'
import type { Stats } from '@/content/schema'
import { buildPoints } from './points'
import { describeStats, pointGrid, readout } from './readout'

const stats: Stats = {
  from: '2026-12-06T12:00:00+01:00',
  folders: ['boot/', 'wm/'],
  types: ['ts', 'other'],
  commits: [
    [0, [[0, 0, 120, 4]]],
    [90, [[1, 1, 2, 0]]],
    [24 * 60 + 15, [[0, 0, 10, 10]]],
  ],
}

describe('pointGrid', () => {
  const positions = new Float32Array([10, 10, 50, 50, 53, 50])
  const find = pointGrid(positions)

  it('finds the nearest point within reach', () => {
    expect(find(12, 11)).toBe(0)
    expect(find(51, 50)).toBe(1)
    expect(find(54, 50)).toBe(2)
  })

  it('finds nothing far from every point', () => {
    expect(find(30, 30)).toBe(-1)
    expect(find(500, 500)).toBe(-1)
  })
})

describe('readout', () => {
  it('tells when, where and how much the change under a point was', () => {
    const points = buildPoints(stats)
    const last = points.count - 1

    expect(readout(stats, points, 0)).toBe(
      'dec 06 12:00 · boot/ · .ts · +120 −4',
    )
    expect(readout(stats, points, last)).toBe(
      'dec 07 12:15 · boot/ · .ts · +10 −10',
    )
  })
})

describe('describeStats', () => {
  it('puts the picture into words', () => {
    expect(describeStats(stats)).toBe(
      [
        '3 commits, 06–07 dec.',
        '146 lines changed: 132 added, 14 removed.',
        'Most changed folders: boot/ 144 lines, wm/ 2 lines.',
        'Busiest hour: 12:00 to 13:00.',
        'Busiest day: dec 06, 2 commits.',
      ].join(' '),
    )
  })
})
