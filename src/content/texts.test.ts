import { describe, expect, it } from 'vitest'
import { aboutSchema, experienceSchema, nowSchema } from './schema'
import { about, experience, now } from './texts'

describe('window texts', () => {
  it('reads about, now and experience from content/', () => {
    expect(about.name).toBe('Ruslan Murha')
    expect(now.learning.length).toBeGreaterThan(0)
    expect(experience.length).toBeGreaterThan(0)
  })

  it('rejects an about without a bio', () => {
    expect(() => aboutSchema.parse({ ...about, bio: [] })).toThrow()
  })

  it('rejects a now with a missing field, but not without looking for', () => {
    expect(() => nowSchema.parse({ ...now, studying: undefined })).toThrow()
    expect(() =>
      nowSchema.parse({ ...now, lookingFor: undefined }),
    ).not.toThrow()
  })

  it('rejects an experience entry of an unknown kind', () => {
    expect(() =>
      experienceSchema.parse([{ ...experience[0], kind: 'hobby' }]),
    ).toThrow()
  })
})
