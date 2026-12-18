import { describe, expect, it } from 'vitest'
import { isKnownPath, parseRoute, routePath } from './route'

describe('parseRoute', () => {
  it('reads /p/<slug> as a project', () => {
    expect(parseRoute('/p/project-2')).toEqual({
      name: 'project',
      slug: 'project-2',
    })
    expect(parseRoute('/p/project-2/')).toEqual({
      name: 'project',
      slug: 'project-2',
    })
  })

  it('reads every other address as the desktop', () => {
    for (const path of ['/', '', '/p', '/p/', '/p/a/b', '/lists', '/x/p/a']) {
      expect(parseRoute(path)).toEqual({ name: 'desktop' })
    }
  })

  it('decodes the slug, and keeps a broken escape as typed', () => {
    expect(parseRoute('/p/a%20b')).toEqual({ name: 'project', slug: 'a b' })
    expect(parseRoute('/p/%E0%A4%A')).toEqual({
      name: 'project',
      slug: '%E0%A4%A',
    })
  })
})

describe('the list', () => {
  it('reads /list and writes it back', () => {
    expect(parseRoute('/list')).toEqual({ name: 'list' })
    expect(parseRoute('/list/')).toEqual({ name: 'list' })
    expect(routePath({ name: 'list' })).toBe('/list')
  })
})

describe('routePath', () => {
  it('writes a project as /p/<slug> and the desktop as /', () => {
    expect(routePath({ name: 'project', slug: 'project-2' })).toBe(
      '/p/project-2',
    )
    expect(routePath({ name: 'desktop' })).toBe('/')
  })

  it('reads back what it writes', () => {
    const route = { name: 'project', slug: 'a b/c' } as const

    expect(parseRoute(routePath(route))).toEqual(route)
  })
})

describe('isKnownPath', () => {
  it('knows the desktop, the list and the project addresses', () => {
    for (const path of ['/', '', '/index.html', '/list', '/list/', '/p/x']) {
      expect(isKnownPath(path)).toBe(true)
    }
  })

  it('knows nothing else', () => {
    for (const path of ['/p', '/p/a/b', '/lists', '/admin', '/.env']) {
      expect(isKnownPath(path)).toBe(false)
    }
  })
})
