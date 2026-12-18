import { describe, expect, it } from 'vitest'
import { createProjectAssets } from './assets'
import { createProjectRegistry } from './createRegistry'
import { findProject, projects } from './registry'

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

  it('rejects an unknown demo type, naming the field', () => {
    expect(() =>
      createProjectRegistry([{ ...project, demo: { type: 'flash' } }]),
    ).toThrow(/record 1: demo\.type/)
  })

  it('rejects a project without a cover', () => {
    expect(() =>
      createProjectRegistry([{ ...project, cover: undefined }]),
    ).toThrow(/record 1: cover/)
  })
})

describe('content/projects', () => {
  // every folder that holds any file, project.json or not
  const folders = [
    ...new Set(
      Object.keys(import.meta.glob('/content/projects/*/**')).map(
        (path) => path.split('/')[3],
      ),
    ),
  ].sort()

  it('finds every project folder by itself, with no list in src/', () => {
    expect(projects.map((item) => item.slug).sort()).toEqual(folders)
  })

  it('lists projects by their order', () => {
    const orders = projects.map((item) => item.order)

    expect(orders).toEqual([...orders].sort((a, b) => a - b))
  })

  it('finds a project by its slug', () => {
    expect(findProject('project-2')?.title).toBe('Project 2')
    expect(findProject('nope')).toBeUndefined()
  })

  it('gives every project a cover from its own folder', () => {
    for (const item of projects) {
      expect(createProjectAssets(item).cover).toContain(
        `/content/projects/${item.slug}/`,
      )
    }
  })
})
