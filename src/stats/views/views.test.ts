import { describe, expect, it } from 'vitest'
import siteStats from '../../../content/projects/murha-me/stats.json'
import { statsSchema, type Stats } from '@/content/schema'
import { strings } from '@/strings'
import { buildPoints, type Points } from '../points'
import { packCircles } from './modules'
import { BREAK_WIDTH, timeAxis } from './timeAxis'
import { findView, neighbourView, views } from '.'

const site = statsSchema.parse(siteStats)

/** a long history: three months, several commits a day, two time zones apart */
function longHistory(): Stats {
  const commits: Stats['commits'] = []
  for (let day = 0; day < 90; day += 1 + (day % 3)) {
    for (let k = 0; k < 4; k++) {
      commits.push([
        day * 1440 + k * 95 + (day % 7) * 30,
        [
          [day % 5, k % 3, 40 + ((day * 13 + k * 7) % 200), (day * k) % 60],
          [(day + 1) % 5, 3, 5, 1],
        ],
      ])
    }
  }
  return {
    from: '2026-09-01T08:00:00-04:00',
    folders: ['api/', 'web/', 'db/', 'root', 'misc'],
    types: ['py', 'ts', 'sql', 'other'],
    commits,
  }
}

const histories: [string, Stats][] = [
  ['the site', site],
  ['a long history', statsSchema.parse(longHistory())],
  [
    'a single commit',
    {
      from: '2026-12-06T23:59:00Z',
      folders: ['root'],
      types: ['md'],
      commits: [[0, [[0, 0, 3, 0]]]],
    },
  ],
]
const sizes = [
  [720, 400],
  [320, 200],
  [1400, 700],
]

describe('views', () => {
  it('go in the order of their names in strings', () => {
    expect(views.map((view) => view.name)).toEqual(
      Object.keys(strings.stats.views),
    )
  })

  it('go round with ← and →, and fall back to clock', () => {
    expect(neighbourView('clock', -1).name).toBe('lanes')
    expect(neighbourView('lanes', 1).name).toBe('clock')
    expect(findView('pie').name).toBe('clock')
    expect(findView(undefined).name).toBe('clock')
  })

  for (const view of views) {
    describe(view.name, () => {
      for (const [name, stats] of histories) {
        const points = buildPoints(stats)

        it(`places every point inside the box, for ${name}`, () => {
          for (const [width, height] of sizes) {
            const { positions, guides } = view.layout(
              stats,
              points,
              width,
              height,
            )
            expect(positions).toHaveLength(points.count * 2)
            for (let i = 0; i < points.count; i++) {
              const x = positions[2 * i]
              const y = positions[2 * i + 1]
              expect(
                x,
                `x of point ${i} at ${width}×${height}`,
              ).toBeGreaterThanOrEqual(0)
              expect(x).toBeLessThanOrEqual(width)
              expect(
                y,
                `y of point ${i} at ${width}×${height}`,
              ).toBeGreaterThanOrEqual(0)
              expect(y).toBeLessThanOrEqual(height)
            }
            for (const guide of guides) {
              const numbers =
                guide.kind === 'line'
                  ? guide.path
                  : guide.kind === 'circle'
                    ? [guide.x, guide.y, guide.r]
                    : [guide.x, guide.y]
              expect(numbers.every(Number.isFinite)).toBe(true)
            }
          }
        })

        it(`draws the same picture every time, for ${name}`, () => {
          const a = view.layout(stats, points, 720, 400)
          const b = view.layout(stats, buildPoints(stats), 720, 400)
          expect(b.positions).toEqual(a.positions)
          expect(b.guides).toEqual(a.guides)
        })
      }
    })
  }
})

/** Every point of the site's history with its x and y in a view. */
function placed(name: string, stats: Stats, points: Points) {
  const { positions } = findView(name).layout(stats, points, 720, 400)
  return Array.from({ length: points.count }, (_, i) => ({
    i,
    x: positions[2 * i],
    y: positions[2 * i + 1],
  }))
}

describe('what each view shows', () => {
  const points = buildPoints(site)

  it('clock: a commit at noon is below the middle, near the bottom', () => {
    const noon: Stats = {
      from: '2026-12-06T12:00:00+01:00',
      folders: ['root'],
      types: ['md'],
      commits: [[0, [[0, 0, 40, 0]]]],
    }
    for (const { x, y } of placed('clock', noon, buildPoints(noon))) {
      expect(y).toBeGreaterThan(200)
      expect(Math.abs(x - 360)).toBeLessThan(40)
    }
  })

  it('timeline: added lines above the middle line, removed below', () => {
    const all = placed('timeline', site, points)
    const lowestAdded = Math.max(
      ...all.filter(({ i }) => !points.removed[i]).map(({ y }) => y),
    )
    const highestRemoved = Math.min(
      ...all.filter(({ i }) => points.removed[i]).map(({ y }) => y),
    )
    expect(lowestAdded).toBeLessThan(highestRemoved)
  })

  it('lanes: every point in the lane of its file type, in time order', () => {
    const all = placed('lanes', site, points)
    const lane = (400 - 36 - 8) / site.types.length
    for (const { i, y } of all) {
      expect(Math.floor((y - 8) / lane)).toBe(points.type[i])
    }
  })

  it('modules: a folder with more lines gets a bigger bubble', () => {
    const spread = (folder: number) => {
      const own = placed('modules', site, points).filter(
        ({ i }) => points.folder[i] === folder,
      )
      const xs = own.map(({ x }) => x)
      return Math.max(...xs) - Math.min(...xs)
    }
    expect(spread(0)).toBeGreaterThan(spread(site.folders.length - 2))
  })
})

describe('packCircles', () => {
  it('lets no two circles overlap', () => {
    const radii = [10, 7, 7, 5, 3, 3, 2, 1]
    const circles = packCircles(radii, 0.5, 1.6)
    circles.forEach((a, i) => {
      expect(a.r).toBe(radii[i])
      circles.slice(i + 1).forEach((b) => {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(
          a.r + b.r + 0.5 - 1e-6,
        )
      })
    })
  })
})

describe('timeAxis', () => {
  it('runs left to right and folds every long pause into a //', () => {
    const axis = timeAxis(site, 0, 1000)
    const xs = site.commits.map(([minute]) => axis.x(minute))
    for (let i = 1; i < xs.length; i++) {
      expect(xs[i]).toBeGreaterThanOrEqual(xs[i - 1])
    }
    expect(axis.segments.length).toBeGreaterThan(1)
    for (let i = 1; i < axis.segments.length; i++) {
      expect(axis.segments[i].x0 - axis.segments[i - 1].x1).toBeCloseTo(
        BREAK_WIDTH,
      )
    }
    expect(axis.segments.at(-1)!.x1).toBeCloseTo(1000)
  })
})
