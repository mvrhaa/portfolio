import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useWindowStore } from '@/wm/windowStore'
import { Desktop } from './Desktop'

function rect(left: number, top: number, width: number, height: number) {
  return {
    left,
    top,
    width,
    height,
    x: left,
    y: top,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect
}

describe('Desktop', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
    // the first-visit windows have their own test below
    useWindowStore.setState({ seeded: true })
  })

  it('opens about.txt, contact, projects and the terminal after the boot', () => {
    useWindowStore.setState({ seeded: false })
    render(<Desktop />)

    const { windows, activeWindowId } = useWindowStore.getState()
    expect(windows.map((window) => window.app)).toEqual([
      'about.txt',
      'achievements.txt',
      'projects',
      'terminal',
      'contact',
    ])
    // contact lies on top, the terminal is the one to type into
    expect(windows[3].id).toBe(activeWindowId)
    expect(windows[4].zIndex).toBeGreaterThan(windows[3].zIndex)
    expect(screen.getByText('Ruslan Murha')).toBeInTheDocument()

    const prompt = screen.getByRole('textbox', { name: 'terminal command' })
    expect(prompt).toHaveFocus()
    fireEvent.keyDown(prompt, { key: ' ' })
    expect(
      screen.getByRole('img', { name: 'Minotaur logo' }),
    ).toBeInTheDocument()
  })

  it('does not reopen the first-visit windows once they are closed', () => {
    useWindowStore.setState({ seeded: false })
    render(<Desktop />).unmount()
    useWindowStore.getState().resetWindows()
    render(<Desktop />)

    expect(useWindowStore.getState().windows).toHaveLength(0)
  })

  it('renders the desktop layout region', () => {
    render(<Desktop />)

    expect(screen.getByRole('main', { name: 'desktop' })).toBeInTheDocument()
  })

  it('renders and controls a store-bound window', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)

    const windowRegion = screen.getByRole('dialog', { name: 'C:\\projects' })
    fireEvent.click(screen.getByRole('button', { name: 'maximize' }))
    expect(windowRegion.closest('article')).toHaveAttribute(
      'data-active',
      'true',
    )

    fireEvent.click(screen.getByRole('button', { name: 'close' }))
    expect(useWindowStore.getState().windows).toHaveLength(0)
  })

  it('drags a window by any part of its title bar', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)

    // the empty bar next to the title, not the title text itself
    const bar = screen.getByRole('heading', {
      name: 'C:\\projects',
    }).parentElement!
    fireEvent.pointerDown(bar, { pointerId: 1, clientX: 600, clientY: 50 })
    fireEvent.pointerMove(bar, { pointerId: 1, clientX: 652, clientY: 190 })
    fireEvent.pointerUp(bar, { pointerId: 1, clientX: 652, clientY: 190 })

    expect(useWindowStore.getState().windows[0]).toEqual(
      expect.objectContaining({ x: 300, y: 180 }),
    )
  })

  it('does not drag when the press starts on a title bar button', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)

    const minimize = screen.getByRole('button', { name: 'minimize' })
    fireEvent.pointerDown(minimize, { pointerId: 1, clientX: 900, clientY: 50 })
    fireEvent.pointerMove(minimize, {
      pointerId: 1,
      clientX: 960,
      clientY: 200,
    })

    expect(useWindowStore.getState().windows[0]).toEqual(
      expect.objectContaining({ x: 248, y: 40 }),
    )
  })

  it('keeps a minimized terminal mounted so it remembers what was typed', () => {
    const id = useWindowStore.getState().openWindow('terminal')
    render(<Desktop />)

    const prompt = screen.getByRole('textbox', { name: 'terminal command' })
    fireEvent.keyDown(prompt, { key: ' ' })
    fireEvent.change(prompt, { target: { value: 'ls' } })
    fireEvent.keyDown(prompt, { key: 'Enter' })

    act(() => useWindowStore.getState().minimizeWindow(id))
    expect(screen.queryByRole('dialog', { name: 'terminal' })).toBeNull()

    act(() => useWindowStore.getState().focusWindow(id))
    expect(screen.getByRole('log')).toHaveTextContent('guest@murha.me:~$ ls')
  })

  it('selects the icons a box dragged on the empty desktop covers', () => {
    render(<Desktop />)

    const projects = screen.getByRole('button', { name: 'Open projects/' })
    const terminal = screen.getByRole('button', { name: 'Open terminal' })
    vi.spyOn(projects, 'getBoundingClientRect').mockReturnValue(
      rect(24, 24, 96, 88),
    )
    vi.spyOn(terminal, 'getBoundingClientRect').mockReturnValue(
      rect(132, 136, 96, 88),
    )

    const desktop = screen.getByRole('main', { name: 'desktop' })
    fireEvent.pointerDown(desktop, { pointerId: 2, clientX: 10, clientY: 10 })
    fireEvent.pointerMove(desktop, { pointerId: 2, clientX: 80, clientY: 60 })

    expect(screen.getByTestId('marquee')).toBeInTheDocument()
    expect(projects).toHaveAttribute('data-selected', 'true')
    expect(terminal).toHaveAttribute('data-selected', 'false')

    fireEvent.pointerUp(desktop, { pointerId: 2, clientX: 80, clientY: 60 })
    expect(screen.queryByTestId('marquee')).not.toBeInTheDocument()
    expect(projects).toHaveAttribute('data-selected', 'true')

    fireEvent.pointerDown(desktop, { pointerId: 3, clientX: 900, clientY: 600 })
    expect(projects).toHaveAttribute('data-selected', 'false')
  })

  it('keeps window text unselected while the box is drawn', () => {
    useWindowStore.getState().openWindow('about.txt')
    render(<Desktop />)

    const desktop = screen.getByRole('main', { name: 'desktop' })
    const press = fireEvent.pointerDown(desktop, {
      pointerId: 2,
      clientX: 10,
      clientY: 10,
    })

    // a cancelled press is what stops the browser from selecting text
    expect(press).toBe(false)
    expect(desktop).toHaveAttribute('data-selecting', 'true')
    expect(
      fireEvent(document, new Event('selectstart', { cancelable: true })),
    ).toBe(false)

    fireEvent.pointerUp(desktop, { pointerId: 2 })
    expect(desktop).toHaveAttribute('data-selecting', 'false')
  })

  it('resizes a window from a corner and from a side', () => {
    useWindowStore.getState().openWindow('projects')
    const { container } = render(<Desktop />)

    const corner = container.querySelector('[data-edge="se"]')!
    fireEvent.pointerDown(corner, { pointerId: 4, clientX: 968, clientY: 520 })
    fireEvent.pointerMove(corner, { pointerId: 4, clientX: 868, clientY: 460 })
    fireEvent.pointerUp(corner, { pointerId: 4 })

    expect(useWindowStore.getState().windows[0]).toEqual(
      expect.objectContaining({ x: 248, y: 40, width: 620, height: 420 }),
    )

    const left = container.querySelector('[data-edge="w"]')!
    fireEvent.pointerDown(left, { pointerId: 5, clientX: 248, clientY: 200 })
    fireEvent.pointerMove(left, { pointerId: 5, clientX: 300, clientY: 900 })
    fireEvent.pointerUp(left, { pointerId: 5 })

    expect(useWindowStore.getState().windows[0]).toEqual(
      expect.objectContaining({ x: 300, y: 40, width: 568, height: 420 }),
    )
  })

  it('has no resize grips on a maximized window', () => {
    useWindowStore.getState().openWindow('projects')
    const { container } = render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'maximize' }))

    expect(container.querySelector('[data-edge]')).toBeNull()
  })

  it('does not draw a selection box when the press starts on an icon', () => {
    render(<Desktop />)

    const projects = screen.getByRole('button', { name: 'Open projects/' })
    fireEvent.pointerDown(projects, { pointerId: 2, clientX: 40, clientY: 40 })
    fireEvent.pointerMove(projects, {
      pointerId: 2,
      clientX: 300,
      clientY: 300,
    })

    expect(screen.queryByTestId('marquee')).not.toBeInTheDocument()
  })

  it('selects an icon on click', () => {
    render(<Desktop />)

    const about = screen.getByRole('button', { name: 'Open about.txt' })
    fireEvent.click(about)

    expect(about).toHaveAttribute('data-selected', 'true')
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
    const projectButton = screen.getByRole('button', { name: 'C:\\projects' })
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
