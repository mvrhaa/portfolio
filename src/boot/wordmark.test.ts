import { describe, expect, it } from 'vitest'
import { wordmarkLines, wordmarkRedRuns } from './wordmark'

describe('wordmark data', () => {
  it('paints the dot between name and surname red', () => {
    const red = wordmarkRedRuns.map(([row, start, end]) =>
      wordmarkLines[row].slice(start, end),
    )

    expect(red).toEqual(['_', '(_)'])
  })
})
