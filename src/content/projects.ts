import type { Project } from './schema'

export type ProjectFilters = {
  status?: Project['status']
  year?: number
  tag?: string
}

export function sortProjects(projects: readonly Project[]): Project[] {
  return [...projects].sort(
    (a, b) =>
      a.order - b.order ||
      b.year - a.year ||
      a.title.localeCompare(b.title, 'en'),
  )
}

export function filterProjects(
  projects: readonly Project[],
  filters: ProjectFilters = {},
): Project[] {
  return projects.filter((project) => {
    if (filters.status && project.status !== filters.status) return false
    if (filters.year !== undefined && project.year !== filters.year)
      return false
    if (
      filters.tag &&
      !project.tags.some(
        (tag) => tag.toLocaleLowerCase() === filters.tag?.toLocaleLowerCase(),
      )
    ) {
      return false
    }
    return true
  })
}

export function getInProgressProjects(projects: readonly Project[]): Project[] {
  return sortProjects(filterProjects(projects, { status: 'in-progress' }))
}
