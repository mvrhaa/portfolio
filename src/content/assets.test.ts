import { describe, expect, it } from 'vitest'
import { createProjectAssets, galleryImages } from './assets'
import type { Project } from './schema'

const project: Project = {
  slug: 'project-2',
  title: 'Project 2',
  year: 2026,
  tags: ['Web'],
  role: 'Developer',
  stack: ['React'],
  summary: 'Summary',
  links: {},
  cover: '/content/projects/project-2/cover.webp',
  demo: { type: 'none' },
  status: 'published',
  order: 2,
}

describe('project assets', () => {
  it('resolves cover, gallery and case assets for a project', () => {
    const assets = createProjectAssets(
      project,
      {
        '/content/projects/project-2/cover.webp': '/assets/cover.webp',
      },
      {
        '/content/projects/project-2/gallery/01.webp':
          '/assets/gallery-01.webp',
        '/content/projects/project-2/gallery/02.png': '/assets/gallery-02.png',
        '/content/projects/project-1/gallery/01.webp': '/assets/other.webp',
      },
      {
        '/content/projects/project-2/case.md': '# Project 2',
      },
    )

    expect(assets).toEqual({
      cover: '/assets/cover.webp',
      gallery: ['/assets/gallery-01.webp', '/assets/gallery-02.png'],
      case: '# Project 2',
    })
  })

  it('falls back to the cover path and leaves optional assets absent', () => {
    expect(createProjectAssets(project, {}, {}, {})).toEqual({
      cover: project.cover,
      gallery: [],
      case: undefined,
    })
  })
})

describe('galleryImages', () => {
  it('finds the pictures of one project by file name', () => {
    expect(
      galleryImages('project-2', {
        '/content/projects/project-2/gallery/01.webp': '/assets/01.webp',
        '/content/projects/project-2/gallery/chart.png': '/assets/chart.png',
        '/content/projects/project-22/gallery/01.webp': '/assets/x.webp',
      }),
    ).toEqual({
      '01.webp': '/assets/01.webp',
      'chart.png': '/assets/chart.png',
    })
  })

  it('is empty for a project without a gallery', () => {
    expect(galleryImages('project-9', {})).toEqual({})
  })
})
