import type { Stats } from './schema'

type StatsModules = Record<string, () => Promise<unknown>>

// not eager: a project's history is only loaded once its statistics open,
// and every stats.json becomes its own small chunk
const statsModules: StatsModules = import.meta.glob(
  '/content/projects/*/stats.json',
  { import: 'default' },
)

const pathOf = (slug: string) => `/content/projects/${slug}/stats.json`

/** Whether a project has a stats.json, so its card offers statistics. */
export function hasStats(
  slug: string,
  modules: StatsModules = statsModules,
): boolean {
  return pathOf(slug) in modules
}

/** The git history of a project, or undefined when it has none. */
export async function loadStats(
  slug: string,
  modules: StatsModules = statsModules,
): Promise<Stats | undefined> {
  const load = modules[pathOf(slug)]
  if (!load) return undefined
  // the schema, and zod with it, loads with the first statistics opened
  const [{ statsSchema }, record] = await Promise.all([
    import('./schema'),
    load(),
  ])
  return statsSchema.parse(record)
}
