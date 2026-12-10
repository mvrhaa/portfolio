import { describe, expect, it } from 'vitest'
import type { Stats } from '@/content/schema'
import { buildPoints, linesPerPoint, MAX_POINTS, random } from './points'

const stats: Stats = {
  from: '2026-12-06T12:00:00+01:00',
  folders: ['boot/', 'wm/'],
  types: ['ts', 'css'],
  commits: [
    [0, [[0, 0, 6, 2]]],
    [30, [[1, 1, 3, 0]]],
  ],
}

describe('points', () => {
  it('makes a point for every two lines, more lines per point past the limit', () => {
    expect(linesPerPoint(100)).toBe(2)
    expect(linesPerPoint(MAX_POINTS * 3)).toBe(3)
  })

  it('lays out a point per two lines, commit by commit, added first', () => {
    const points = buildPoints(stats)

    // 6 added → 3, 2 removed → 1, 3 added → 2
    expect(points.count).toBe(6)
    expect([...points.removed]).toEqual([0, 0, 0, 1, 0, 0])
    expect([...points.commit]).toEqual([0, 0, 0, 0, 1, 1])
    expect([...points.minute]).toEqual([0, 0, 0, 0, 30, 30])
    expect([...points.folder]).toEqual([0, 0, 0, 0, 1, 1])
    expect([...points.type]).toEqual([0, 0, 0, 0, 1, 1])
  })

  it('gives every point the same seeds every time', () => {
    const a = buildPoints(stats)
    const b = buildPoints(stats)
    expect(a.seed).toEqual(b.seed)
    expect(a.seed2).toEqual(b.seed2)
    for (const value of a.seed) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('stays near the limit for a long history', () => {
    const big: Stats = {
      ...stats,
      commits: Array.from({ length: 300 }, (_, index) => [
        index,
        [[0, 0, 200, 50]],
      ]),
    }
    expect(buildPoints(big).count).toBeLessThanOrEqual(MAX_POINTS + 300)
  })

  it('draws numbers from a seeded generator', () => {
    const a = random(7)
    const b = random(7)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })
})
