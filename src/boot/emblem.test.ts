import { describe, expect, it } from 'vitest'
import { EMBLEM_COLS, EMBLEM_LINES, EMBLEM_MASK, EMBLEM_ROWS } from './emblem'

describe('emblem data', () => {
  it('has the declared size for lines and mask', () => {
    expect(EMBLEM_LINES).toHaveLength(EMBLEM_ROWS)
    expect(EMBLEM_MASK).toHaveLength(EMBLEM_ROWS)

    for (const line of [...EMBLEM_LINES, ...EMBLEM_MASK]) {
      expect(line).toHaveLength(EMBLEM_COLS)
    }
  })

  it('uses only known colors in the mask', () => {
    expect(EMBLEM_MASK.join('')).toMatch(/^[ .rd]*$/)
  })

  it('gives every visible character a color', () => {
    EMBLEM_LINES.forEach((line, row) => {
      ;[...line].forEach((char, column) => {
        if (char !== ' ') expect(EMBLEM_MASK[row][column]).not.toBe(' ')
      })
    })
  })
})
