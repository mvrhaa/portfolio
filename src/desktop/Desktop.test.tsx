import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useWindowStore } from '@/wm/windowStore'
import { Desktop } from './Desktop'

describe('Desktop', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('renders the desktop layout region', () => {
    render(<Desktop />)

    expect(screen.getByRole('main', { name: 'desktop' })).toBeInTheDocument()
  })

  it('renders and controls a store-bound window', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)

    const windowRegion = screen.getByRole('region', { name: 'projects' })
    fireEvent.click(screen.getByRole('button', { name: 'maximize' }))
    expect(windowRegion.closest('article')).toHaveAttribute(
      'data-active',
      'true',
    )

    fireEvent.click(screen.getByRole('button', { name: 'close' }))
    expect(useWindowStore.getState().windows).toHaveLength(0)
  })

  it('drags a window by its title bar', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)

    const title = screen.getByRole('heading', { name: 'projects' })
    fireEvent.pointerDown(title, { pointerId: 1, clientX: 72, clientY: 56 })
    fireEvent.pointerMove(title, { pointerId: 1, clientX: 200, clientY: 180 })
    fireEvent.pointerUp(title, { pointerId: 1, clientX: 200, clientY: 180 })

    expect(useWindowStore.getState().windows[0]).toEqual(
      expect.objectContaining({ x: 200, y: 180 }),
    )
  })

  it('closes the active window with Escape', () => {
    useWindowStore.getState().openWindow('projects')
    useWindowStore.getState().openWindow('terminal')
    render(<Desktop />)

    const activeId = useWindowStore.getState().activeWindowId
    fireEvent.keyDown(window, { key: 'Escape' })

    expect(useWindowStore.getState().windows).toHaveLength(1)
    expect(useWindowStore.getState().windows[0].id).not.toBe(activeId)
  })

  it('opens desktop applications by keyboard', () => {
    render(<Desktop />)

    fireEvent.keyDown(screen.getByRole('button', { name: 'Open projects/' }), {
      key: 'Enter',
    })

    expect(useWindowStore.getState().windows).toEqual([
      expect.objectContaining({ app: 'projects' }),
    ])
  })

  it('shows taskbar controls and focuses open windows', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)

    expect(
      screen.getByRole('contentinfo', { name: 'Taskbar' }),
    ).toBeInTheDocument()
    const projectButton = screen.getByRole('button', { name: 'projects' })
    fireEvent.click(projectButton)

    expect(projectButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens the start menu and an application', () => {
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'START' }))
    expect(
      screen.getByRole('navigation', { name: 'Start menu' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'projects/' }))
    expect(useWindowStore.getState().windows).toEqual([
      expect.objectContaining({ app: 'projects' }),
    ])
  })

  it('moves desktop icon focus with arrow keys', () => {
    render(<Desktop />)

    const projects = screen.getByRole('button', { name: 'Open projects/' })
    projects.focus()
    fireEvent.keyDown(projects, { key: 'ArrowRight' })

    expect(
      screen.getByRole('button', { name: 'Open experience/' }),
    ).toHaveFocus()

    fireEvent.keyDown(
      screen.getByRole('button', { name: 'Open experience/' }),
      { key: 'ArrowDown' },
    )
    expect(screen.getByRole('button', { name: 'Open terminal' })).toHaveFocus()
  })
})
