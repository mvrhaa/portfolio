import { describe, expect, it } from 'vitest'
import { emblemLines, emblemRedRuns } from './emblem'

describe('emblem data', () => {
  it('has no empty first or last line', () => {
    expect(emblemLines[0].trim()).not.toBe('')
    expect(emblemLines.at(-1)?.trim()).not.toBe('')
  })

  it('points every red run at visible characters of its line', () => {
    for (const [row, start, end] of emblemRedRuns) {
      const line = emblemLines[row]

      expect(line).toBeDefined()
      expect(start).toBeLessThan(end)
      expect(end).toBeLessThanOrEqual(line.length)
      expect(line.slice(start, end)).not.toMatch(/ /)
    }
  })
})
