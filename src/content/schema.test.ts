import { describe, expect, it } from 'vitest'
import { projectSchema, statsSchema } from './schema'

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
    src: 'index.html',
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

  it('takes a demo file inside the demo folder only', () => {
    const withSrc = (src: string) =>
      projectSchema.safeParse({
        ...validProject,
        demo: { type: 'iframe', src },
      }).success

    expect(withSrc('index.html')).toBe(true)
    expect(withSrc('build/index.html')).toBe(true)
    expect(withSrc('/demos/project-2/index.html')).toBe(false)
    expect(withSrc('../project-3/index.html')).toBe(false)
    expect(withSrc('a/../../b.html')).toBe(false)
    expect(withSrc('https://example.com/')).toBe(false)
    expect(withSrc('javascript:alert(1)')).toBe(false)
    expect(withSrc('a//b.html')).toBe(false)
    expect(withSrc('')).toBe(false)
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

const validStats = {
  from: '2026-12-06T12:59:56+01:00',
  folders: ['boot/', 'misc'],
  types: ['ts', 'other'],
  commits: [
    [0, [[0, 0, 120, 4]]],
    [12, [[1, 1, 18, 9]]],
  ],
}

describe('statsSchema', () => {
  it('parses a valid stats.json', () => {
    expect(statsSchema.parse(validStats)).toEqual(validStats)
  })

  it('needs the time zone of the first commit', () => {
    expect(() =>
      statsSchema.parse({ ...validStats, from: '2026-12-06 12:59' }),
    ).toThrow()
  })

  it('rejects a folder or type that is not in the lists', () => {
    const result = statsSchema.safeParse({
      ...validStats,
      commits: [[0, [[2, 0, 1, 0]]]],
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].path).toEqual(['commits', 0, 1, 0])
  })

  it('rejects commits out of order and negative numbers', () => {
    expect(
      statsSchema.safeParse({
        ...validStats,
        commits: [validStats.commits[1], validStats.commits[0]],
      }).success,
    ).toBe(false)
    expect(
      statsSchema.safeParse({
        ...validStats,
        commits: [[0, [[0, 0, -1, 0]]]],
      }).success,
    ).toBe(false)
  })
})
