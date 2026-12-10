import { describe, expect, it } from 'vitest'
import { hasStats, loadStats } from './stats'

const stats = {
  from: '2026-12-06T12:59:56+01:00',
  folders: ['boot/'],
  types: ['ts'],
  commits: [[0, [[0, 0, 3, 1]]]],
}

const modules = {
  '/content/projects/with-stats/stats.json': async () => stats,
  '/content/projects/broken/stats.json': async () => ({ from: 'yesterday' }),
}

describe('stats', () => {
  it('knows which projects have a stats.json', () => {
    expect(hasStats('with-stats', modules)).toBe(true)
    expect(hasStats('project-2', modules)).toBe(false)
  })

  it('finds the stats.json of murha-me in content/', () => {
    expect(hasStats('murha-me')).toBe(true)
  })

  it('loads and checks the history of a project', async () => {
    await expect(loadStats('with-stats', modules)).resolves.toEqual(stats)
    await expect(loadStats('project-2', modules)).resolves.toBeUndefined()
    await expect(loadStats('broken', modules)).rejects.toThrow()
  })
})
