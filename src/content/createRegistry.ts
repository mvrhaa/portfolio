// with .ts: vite.config.ts checks content through this file, as Node code
import { projectSchema, type Project } from './schema.ts'

/**
 * Checks every project.json against the schema, fills in its defaults and
 * refuses a slug used twice. Runs at build time (scripts/content-plugin.ts),
 * so the browser gets the result and not zod.
 */
export function createProjectRegistry(records: unknown[]): Project[] {
  const projects = records.map((record, index) => {
    const result = projectSchema.safeParse(record)
    if (!result.success) {
      throw new Error(
        `Invalid project at record ${index + 1}: ${result.error.issues
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join('; ')}`,
      )
    }
    return result.data
  })

  const slugs = new Set<string>()
  for (const project of projects) {
    if (slugs.has(project.slug)) {
      throw new Error(`Duplicate project slug: ${project.slug}`)
    }
    slugs.add(project.slug)
  }

  return projects
}
