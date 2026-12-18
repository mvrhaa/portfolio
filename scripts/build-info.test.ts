import { describe, expect, it } from 'vitest'
import { buildInfo, lighthouseBudgets } from './build-info'

const sha = 'a'.repeat(40)
const now = new Date('2026-12-18T19:42:31Z')

describe('buildInfo', () => {
  it('takes the commit from the docker build, then from ci', () => {
    expect(
      buildInfo({ SITE_COMMIT: sha, GITHUB_SHA: 'b'.repeat(40) }, now),
    ).toEqual({ commit: sha, builtAt: '2026-12-18 19:42 UTC' })
    expect(buildInfo({ GITHUB_SHA: sha }, now).commit).toBe(sha)
  })

  it('says dev for anything that is not a commit sha', () => {
    expect(buildInfo({ SITE_COMMIT: 'not-a-sha' }, now).commit).toBe('dev')
  })
})

describe('lighthouseBudgets', () => {
  it('reads the lowest score of every category', () => {
    const config = JSON.stringify({
      ci: {
        assert: {
          assertions: {
            'categories:performance': ['error', { minScore: 0.9 }],
            'categories:accessibility': ['error', { minScore: 0.95 }],
            'resource-summary:script:size': ['error', { maxNumericValue: 1 }],
          },
        },
      },
    })

    expect(lighthouseBudgets(config)).toEqual({
      performance: 90,
      accessibility: 95,
    })
  })
})
