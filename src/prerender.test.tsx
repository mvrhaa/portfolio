import { describe, expect, it } from 'vitest'
import { projects } from '@/content/registry'
import { pages } from './prerender'

describe('pages', () => {
  it('has the desktop, the list and every project', () => {
    expect(pages().map((page) => page.path)).toEqual([
      '/',
      '/list',
      ...projects.map((project) => `/p/${project.slug}`),
    ])
  })

  it('gives every page its own title, description and address', () => {
    const page = pages().find((entry) => entry.path === '/p/minibank')!

    expect(page.title).toBe('minibank — Ruslan Murha · murha.me')
    expect(page.description).toMatch(/^A banking REST API/)
    expect(page.url).toBe('https://murha.me/p/minibank/')
  })

  it('builds the list as it is, the rest for when JavaScript is off', () => {
    const [desktop, list, project] = pages()

    expect(list.body).toMatch(/^<div/)
    expect(list.body).toContain(projects[0].title)
    expect(desktop.body).toMatch(/^<noscript>.*<\/noscript>$/s)
    expect(project.body).toMatch(/^<noscript>/)
    expect(project.body).toContain('href="/list"')
  })
})
