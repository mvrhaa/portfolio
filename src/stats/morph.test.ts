import { describe, expect, it } from 'vitest'
import { easeInOutCubic, guideAlphas, morphPositions } from './morph'

const from = new Float32Array([0, 0, 100, 100])
const to = new Float32Array([100, 50, 0, 0])

describe('morph', () => {
  it('eases in and out', () => {
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(0.5)).toBe(0.5)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(0.1)).toBeLessThan(0.1)
  })

  it('starts where the points were and ends at their new place', () => {
    const delays = new Float32Array([0, 0.9])
    const out = new Float32Array(4)

    expect([...morphPositions(from, to, delays, 0, out)]).toEqual([...from])
    expect([...morphPositions(from, to, delays, 1, out)]).toEqual([...to])
  })

  it('moves each point a little out of step with the others', () => {
    const delays = new Float32Array([0, 1])
    const out = morphPositions(from, to, delays, 0.25, new Float32Array(4))

    // the first is on its way, the second has not left yet
    expect(out[0]).toBeGreaterThan(0)
    expect(out[0]).toBeLessThan(100)
    expect([out[2], out[3]]).toEqual([100, 100])
  })

  it('fades the old guides out first and the new ones in at the end', () => {
    expect(guideAlphas(0)).toEqual({ leaving: 1, arriving: 0 })
    expect(guideAlphas(0.5)).toEqual({ leaving: 0, arriving: 0 })
    expect(guideAlphas(1)).toEqual({ leaving: 0, arriving: 1 })
  })
})
