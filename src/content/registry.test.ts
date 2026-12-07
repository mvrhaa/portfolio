import { describe, expect, it } from 'vitest'
import { createProjectRegistry } from './registry'

const project = {
  slug: 'project-2',
  title: 'Project 2',
  year: 2026,
  tags: ['Web'],
  role: 'Full-stack developer',
  stack: ['React', 'TypeScript'],
  summary: 'A representative project.',
  links: {},
  cover: '/content/projects/project-2/cover.webp',
  demo: { type: 'none' },
  status: 'published',
  order: 2,
}

describe('project registry', () => {
  it('creates a parsed project list', () => {
    expect(createProjectRegistry([project])).toEqual([project])
  })

  it('rejects invalid project records with a useful error', () => {
    expect(() =>
      createProjectRegistry([{ ...project, slug: 'Invalid slug' }]),
    ).toThrow(/slug/)
  })

  it('rejects duplicate slugs', () => {
    expect(() =>
      createProjectRegistry([project, { ...project, title: 'Duplicate' }]),
    ).toThrow('Duplicate project slug: project-2')
  })
})
