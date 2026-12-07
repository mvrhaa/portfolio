import { describe, expect, it } from 'vitest'
import { filterProjects, getInProgressProjects, sortProjects } from './projects'
import type { Project } from './schema'

const project = (
  overrides: Partial<Project> & Pick<Project, 'slug' | 'title'>,
): Project => ({
  year: 2026,
  tags: ['Web'],
  role: 'Developer',
  stack: ['TypeScript'],
  summary: 'Summary',
  links: {},
  cover: `/content/projects/${overrides.slug}/cover.webp`,
  demo: { type: 'none' },
  status: 'published',
  order: 1,
  ...overrides,
})

describe('project helpers', () => {
  const projects = [
    project({
      slug: 'old',
      title: 'Old',
      year: 2023,
      order: 3,
      tags: ['Archive'],
    }),
    project({
      slug: 'active',
      title: 'Active',
      year: 2025,
      order: 1,
      status: 'in-progress',
    }),
    project({
      slug: 'new',
      title: 'New',
      year: 2026,
      order: 1,
      status: 'in-progress',
      tags: ['Web', 'React'],
    }),
  ]

  it('sorts without mutating the source array', () => {
    const source = [...projects]
    const sorted = sortProjects(source)

    expect(sorted.map((item) => item.slug)).toEqual(['new', 'active', 'old'])
    expect(source.map((item) => item.slug)).toEqual(['old', 'active', 'new'])
  })

  it('filters by status, year and tag', () => {
    expect(filterProjects(projects, { status: 'in-progress' })).toHaveLength(2)
    expect(filterProjects(projects, { year: 2026 })).toEqual([projects[2]])
    expect(filterProjects(projects, { tag: 'react' })).toEqual([projects[2]])
  })

  it('returns sorted in-progress projects', () => {
    expect(getInProgressProjects(projects).map((item) => item.slug)).toEqual([
      'new',
      'active',
    ])
  })
})
