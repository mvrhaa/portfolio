import { describe, expect, it } from 'vitest'
import { describePassword, duration } from './passwordStrength'

describe('describePassword', () => {
  it('has nothing to say about an empty password', () => {
    expect(describePassword('')).toEqual({
      bits: 0,
      level: 'very weak',
      crackTime: 'instantly',
    })
  })

  it('knows the most common passwords whatever their case', () => {
    const report = describePassword('PassWord')

    expect(report.level).toBe('very weak')
    expect(report.warning).toMatch(/most common/)
  })

  it('grows with length and kinds of characters', () => {
    const short = describePassword('kitten')
    const mixed = describePassword('Kitten7!')
    const long = describePassword('correct horse battery staple')

    expect(short.bits).toBeLessThan(mixed.bits)
    expect(mixed.bits).toBeLessThan(long.bits)
    expect(short.level).toBe('weak')
    expect(long.level).toBe('very strong')
  })

  it('counts repeats for little', () => {
    const report = describePassword('aaaaaaaaaaaaaaaa')

    expect(report.level).toBe('very weak')
    expect(report.warning).toMatch(/same characters/)
  })
})

describe('duration', () => {
  it('reads seconds as the largest whole unit', () => {
    expect(duration(0.2)).toBe('instantly')
    expect(duration(1)).toBe('1 second')
    expect(duration(150)).toBe('2 minutes')
    expect(duration(3 * 86400)).toBe('3 days')
    expect(duration(40 * 365.25 * 86400)).toBe('40 years')
    expect(duration(1e20)).toBe('more than a million years')
  })
})
