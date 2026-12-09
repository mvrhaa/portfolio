import { describe, expect, it } from 'vitest'
import { projectSchema } from './schema'

const validProject = {
  slug: 'project-2',
  title: 'Project 2',
  year: 2026,
  tags: ['Web'],
  role: 'Full-stack developer',
  stack: ['React', 'TypeScript'],
  summary: 'A representative portfolio project.',
  links: {
    live: 'https://example.com',
    repo: 'https://github.com/example/project',
  },
  cover: '/content/projects/project-2/cover.webp',
  demo: {
    type: 'iframe',
    src: '/demos/project-2/',
  },
  status: 'published',
  order: 2,
}

describe('projectSchema', () => {
  it('parses a valid project', () => {
    expect(projectSchema.parse(validProject)).toEqual(validProject)
  })

  it('rejects an unsafe slug', () => {
    expect(() =>
      projectSchema.parse({
        ...validProject,
        slug: 'Project 2',
      }),
    ).toThrow()
  })

  it('rejects an unknown status', () => {
    expect(() =>
      projectSchema.parse({
        ...validProject,
        status: 'unknown',
      }),
    ).toThrow()
  })

  it('rejects a demo with missing required fields', () => {
    expect(() =>
      projectSchema.parse({
        ...validProject,
        demo: {
          type: 'video',
        },
      }),
    ).toThrow()
  })

  it('rejects an unknown demo type', () => {
    expect(() =>
      projectSchema.parse({
        ...validProject,
        demo: { type: 'flash', src: '/demos/project-2/' },
      }),
    ).toThrow()
  })

  it('rejects a project without a cover', () => {
    expect(() =>
      projectSchema.parse({ ...validProject, cover: undefined }),
    ).toThrow()
    expect(() => projectSchema.parse({ ...validProject, cover: '' })).toThrow()
  })

  it('defaults optional lists and demo', () => {
    const project: Record<string, unknown> = { ...validProject }
    delete project.tags
    delete project.demo
    delete project.links

    expect(
      projectSchema.parse({
        ...project,
        links: undefined,
        demo: undefined,
        tags: undefined,
      }),
    ).toEqual(
      expect.objectContaining({
        tags: [],
        links: {},
        demo: { type: 'none' },
      }),
    )
  })

  it('takes only http and https links', () => {
    for (const live of [
      'javascript:alert(1)',
      'data:text/html,hi',
      'ftp://x.y',
    ]) {
      expect(
        projectSchema.safeParse({ ...validProject, links: { live } }).success,
      ).toBe(false)
    }
    expect(
      projectSchema.safeParse({
        ...validProject,
        links: { live: 'http://example.com', repo: 'https://example.com' },
      }).success,
    ).toBe(true)
  })
})
