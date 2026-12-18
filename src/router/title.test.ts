import { describe, expect, it } from 'vitest'
import { routeTitle } from './title'

describe('routeTitle', () => {
  it('names the tab after the open project', () => {
    expect(routeTitle({ name: 'project', slug: 'project-2' })).toBe(
      'Project 2 — Ruslan Murha · murha.me',
    )
  })

  it('names the desktop, the list and an unknown project', () => {
    expect(routeTitle({ name: 'desktop' })).toBe(
      'Ruslan Murha — portfolio · murha.me',
    )
    expect(routeTitle({ name: 'list' })).toBe(
      'Ruslan Murha — all projects · murha.me',
    )
    expect(routeTitle({ name: 'project', slug: 'nope' })).toBe(
      routeTitle({ name: 'desktop' }),
    )
  })
})
