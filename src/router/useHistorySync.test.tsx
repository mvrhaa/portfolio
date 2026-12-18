import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { openProject } from '@/apps/openProject'
import { Desktop } from '@/desktop/Desktop'
import { useWindowStore } from '@/wm/windowStore'

function card() {
  return useWindowStore
    .getState()
    .windows.find((window) => window.app === 'project')
}

describe('useHistorySync', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
    useWindowStore.setState({ seeded: true })
  })

  it('adds an entry for every project shown and one when the card closes', () => {
    render(<Desktop />)
    const start = window.history.length

    act(() => {
      openProject('project-2')
    })
    expect(window.location.pathname).toBe('/p/project-2')

    act(() => {
      openProject('project-3')
    })
    expect(window.location.pathname).toBe('/p/project-3')

    act(() => useWindowStore.getState().closeWindow(card()!.id))
    expect(window.location.pathname).toBe('/')
    expect(window.history.length).toBe(start + 3)
  })

  it('leaves the address alone while windows move', () => {
    render(<Desktop />)
    act(() => {
      openProject('project-2')
    })
    const entries = window.history.length

    act(() => {
      useWindowStore.getState().setWindowPosition(card()!.id, 10, 10)
      useWindowStore.getState().openWindow('about.txt')
    })

    expect(window.history.length).toBe(entries)
    expect(window.location.pathname).toBe('/p/project-2')
  })

  it('goes back and forward through the projects that were open', async () => {
    render(<Desktop />)
    act(() => {
      openProject('project-2')
    })
    act(() => {
      openProject('project-3')
    })

    act(() => window.history.back())
    await waitFor(() => expect(card()?.props).toEqual({ slug: 'project-2' }))
    expect(
      screen.getByRole('heading', { name: 'Project 2' }),
    ).toBeInTheDocument()

    act(() => window.history.back())
    await waitFor(() => expect(card()).toBeUndefined())
    expect(window.location.pathname).toBe('/')

    act(() => window.history.forward())
    await waitFor(() => expect(card()?.props).toEqual({ slug: 'project-2' }))
  })

  it('lets the address decide on load', () => {
    openProject('project-2')
    render(<Desktop />)

    expect(card()).toBeUndefined()
    expect(window.location.pathname).toBe('/')
  })

  it('keeps an address it does not know until the card opens', () => {
    window.history.replaceState(null, '', '/somewhere')
    render(<Desktop />)

    act(() => {
      useWindowStore.getState().openWindow('about.txt')
    })
    expect(window.location.pathname).toBe('/somewhere')

    act(() => {
      openProject('project-1')
    })
    expect(window.location.pathname).toBe('/p/project-1')
  })
})

describe('the tab title', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
    useWindowStore.setState({ seeded: true })
  })

  it('follows the project card', () => {
    render(<Desktop />)
    expect(document.title).toBe('Ruslan Murha — portfolio · murha.me')

    act(() => {
      openProject('project-2')
    })
    expect(document.title).toBe('Project 2 — Ruslan Murha · murha.me')

    act(() => useWindowStore.getState().closeWindow(card()!.id))
    expect(document.title).toBe('Ruslan Murha — portfolio · murha.me')
  })
})
