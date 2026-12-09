import { sortProjects } from './projects'
import { projectSchema, type Project } from './schema'

const projectFiles = import.meta.glob('/content/projects/*/project.json', {
  eager: true,
  import: 'default',
})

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

/** Every folder in content/projects, in the order the site lists them. */
export const projects: readonly Project[] = sortProjects(
  createProjectRegistry(Object.values(projectFiles)),
)

export function findProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
