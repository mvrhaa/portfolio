import { execFileSync } from 'node:child_process'

export type BuildInfo = {
  /** the full commit SHA the site was built from, or 'dev' */
  commit: string
  /** when, to the minute, in UTC */
  builtAt: string
}

/**
 * Which commit is being built: SITE_COMMIT (the Docker build, which has no
 * .git), GITHUB_SHA (CI), else git itself, else 'dev'.
 */
export function buildInfo(
  env: NodeJS.ProcessEnv = process.env,
  now = new Date(),
): BuildInfo {
  let commit = env.SITE_COMMIT || env.GITHUB_SHA || ''
  if (!commit) {
    try {
      commit = execFileSync('git', ['rev-parse', 'HEAD'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim()
    } catch {
      commit = 'dev'
    }
  }
  return {
    commit: /^[0-9a-f]{40}$/.test(commit) ? commit : 'dev',
    builtAt: now.toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
  }
}

export type Budgets = Record<string, number>

/**
 * The lowest Lighthouse scores CI accepts, from lighthouserc.json, as
 * whole numbers: { performance: 90, accessibility: 95, … }.
 */
export function lighthouseBudgets(config: string): Budgets {
  const assertions = (
    JSON.parse(config) as {
      ci: {
        assert: { assertions: Record<string, [string, { minScore?: number }]> }
      }
    }
  ).ci.assert.assertions
  const budgets: Budgets = {}
  for (const [key, [, options]] of Object.entries(assertions)) {
    const category = /^categories:(.+)$/.exec(key)?.[1]
    if (category && options.minScore !== undefined) {
      budgets[category] = Math.round(options.minScore * 100)
    }
  }
  return budgets
}
