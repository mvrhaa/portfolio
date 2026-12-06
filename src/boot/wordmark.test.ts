import { describe, expect, it } from 'vitest'
import { wordmarkLines, wordmarkMask } from './wordmark'

describe('wordmark data', () => {
  it('paints the dot between name and surname red', () => {
    const red = wordmarkMask.flatMap((mask, row) =>
      [...mask].flatMap((key, column) =>
        key === 'r' ? [wordmarkLines[row][column]] : [],
      ),
    )

    expect(red.join('')).toBe('_(_)')
  })
})
