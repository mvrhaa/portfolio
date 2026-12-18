import { projects as checked } from 'virtual:content'
import { sortProjects } from './projects'
import type { Project } from './schema'

/** Every folder in content/projects, in the order the site lists them. */
export const projects: readonly Project[] = sortProjects(checked)

export function findProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
