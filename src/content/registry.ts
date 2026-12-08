import { projectSchema, type Project } from './schema'

type ProjectModule = () => Promise<{ default: unknown }>

const projectModules = import.meta.glob('/content/projects/*/project.json', {
  eager: false,
  import: 'default',
}) as Record<string, ProjectModule>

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

export async function loadProjectRegistry(): Promise<Project[]> {
  const records = await Promise.all(
    Object.values(projectModules).map(async (load) => load()),
  )
  return createProjectRegistry(records)
}
