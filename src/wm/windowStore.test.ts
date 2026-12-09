import { beforeEach, describe, expect, it } from 'vitest'
import { forgetWindows, useWindowStore } from './windowStore'

describe('window store', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('opens one window per app and focuses it on repeat', () => {
    const firstId = useWindowStore
      .getState()
      .openWindow('projects', { project: 'one' })
    useWindowStore.getState().openWindow('about')
    useWindowStore.getState().openWindow('projects', { project: 'two' })

    const state = useWindowStore.getState()
    expect(state.windows).toHaveLength(2)
    expect(state.windows.find((window) => window.app === 'projects')).toEqual(
      expect.objectContaining({
        id: firstId,
        props: { project: 'two' },
        minimized: false,
      }),
    )
    expect(state.activeWindowId).toBe(firstId)
  })

  it('maintains z-order when windows are focused', () => {
    const firstId = useWindowStore.getState().openWindow('projects')
    const secondId = useWindowStore.getState().openWindow('terminal')
    useWindowStore.getState().focusWindow(firstId)

    const state = useWindowStore.getState()
    const first = state.windows.find((window) => window.id === firstId)
    const second = state.windows.find((window) => window.id === secondId)

    expect(first?.zIndex).toBeGreaterThan(second?.zIndex ?? 0)
    expect(state.activeWindowId).toBe(firstId)
  })

  it('closes windows and activates the next top window', () => {
    const firstId = useWindowStore.getState().openWindow('projects')
    const secondId = useWindowStore.getState().openWindow('terminal')
    useWindowStore.getState().closeWindow(secondId)

    const state = useWindowStore.getState()
    expect(state.windows.map((window) => window.id)).toEqual([firstId])
    expect(state.activeWindowId).toBe(firstId)
  })

  it('closes the active window and selects the top remaining window', () => {
    useWindowStore.getState().openWindow('projects')
    useWindowStore.getState().openWindow('terminal')
    const contactId = useWindowStore.getState().openWindow('contact')

    useWindowStore.getState().closeWindow(contactId)

    const state = useWindowStore.getState()
    expect(state.windows.map((window) => window.app)).toEqual([
      'projects',
      'terminal',
    ])
    expect(state.activeWindowId).toBe(
      state.windows.find((window) => window.app === 'terminal')?.id,
    )
  })

  it('minimizes and restores windows', () => {
    const id = useWindowStore.getState().openWindow('about')

    useWindowStore.getState().minimizeWindow(id)
    expect(useWindowStore.getState().windows[0].minimized).toBe(true)

    useWindowStore.getState().focusWindow(id)
    expect(useWindowStore.getState().windows[0].minimized).toBe(false)
  })

  it('reopening a minimized app restores and focuses it', () => {
    const id = useWindowStore.getState().openWindow('projects')
    useWindowStore.getState().minimizeWindow(id)

    useWindowStore.getState().openWindow('projects')

    const state = useWindowStore.getState()
    expect(state.windows).toHaveLength(1)
    expect(state.windows[0]).toEqual(
      expect.objectContaining({
        id,
        minimized: false,
      }),
    )
    expect(state.activeWindowId).toBe(id)
  })

  it('toggles maximized state', () => {
    const id = useWindowStore.getState().openWindow('project')

    useWindowStore.getState().toggleMaximizeWindow(id)
    expect(useWindowStore.getState().windows[0].maximized).toBe(true)

    useWindowStore.getState().toggleMaximizeWindow(id)
    expect(useWindowStore.getState().windows[0].maximized).toBe(false)
  })

  it('updates window position', () => {
    const id = useWindowStore.getState().openWindow('project')

    useWindowStore.getState().setWindowPosition(id, 120, 80)

    expect(useWindowStore.getState().windows[0]).toEqual(
      expect.objectContaining({ x: 120, y: 80 }),
    )
  })

  it('uses the default layout for apps and cascades positions', () => {
    useWindowStore.getState().openWindow('projects')
    useWindowStore.getState().openWindow('terminal')

    const state = useWindowStore.getState()
    expect(state.windows[0]).toEqual(
      expect.objectContaining({
        width: 720,
        height: 480,
        x: 248,
        y: 40,
      }),
    )
    expect(state.windows[1]).toEqual(
      expect.objectContaining({
        width: 760,
        height: 480,
        x: 300,
        y: 84,
      }),
    )
  })

  it('reset layout restores app layout and visibility', () => {
    const id = useWindowStore.getState().openWindow('projects')
    useWindowStore.getState().setWindowPosition(id, 200, 160)
    useWindowStore.getState().toggleMaximizeWindow(id)
    useWindowStore.getState().minimizeWindow(id)

    useWindowStore.getState().resetLayout()

    expect(useWindowStore.getState().windows[0]).toEqual(
      expect.objectContaining({
        x: 248,
        y: 40,
        width: 720,
        height: 480,
        maximized: false,
        minimized: false,
      }),
    )
  })

  it('gives every window a pid that is never reused', () => {
    const first = useWindowStore.getState().openWindow('projects')
    useWindowStore.getState().openWindow('terminal')
    useWindowStore.getState().closeWindow(first)
    useWindowStore.getState().openWindow('contact')

    expect(
      useWindowStore.getState().windows.map(({ app, pid }) => [app, pid]),
    ).toEqual([
      ['terminal', 2],
      ['contact', 3],
    ])
  })

  it('seeds the first-visit windows once, where they are placed', () => {
    useWindowStore.setState({ seeded: false })
    const layout = { x: 10, y: 20, width: 300, height: 200 }
    const seed = [
      { app: 'about.txt', layout },
      { app: 'terminal', layout: { ...layout, x: 400 } },
    ]

    useWindowStore.getState().seedWindows(seed)
    useWindowStore.getState().seedWindows(seed)

    const { windows, activeWindowId } = useWindowStore.getState()
    expect(windows).toHaveLength(2)
    expect(windows[0]).toEqual(expect.objectContaining({ x: 10, y: 20 }))
    expect(windows[1]).toEqual(expect.objectContaining({ x: 400, y: 20 }))
    expect(activeWindowId).toBe(windows[1].id)
  })

  it('remembers when each seeded window launches until it has', () => {
    useWindowStore.setState({ seeded: false })
    const layout = { x: 0, y: 0, width: 400, height: 300 }
    useWindowStore.getState().seedWindows([
      { app: 'about.txt', layout, launchDelay: 400 },
      { app: 'terminal', layout, launchDelay: 150 },
      { app: 'contact', layout },
    ])

    const [about, terminal] = useWindowStore.getState().windows
    expect(useWindowStore.getState().launching).toEqual({
      [about.id]: 400,
      [terminal.id]: 150,
    })

    useWindowStore.getState().finishLaunch(terminal.id)
    expect(useWindowStore.getState().launching).toEqual({ [about.id]: 400 })
    // a reload shows the windows as they are, without launching them again
    expect(sessionStorage.getItem('murha-window-layout')).not.toContain(
      'launching',
    )
  })

  it('keeps the layout for this visit only', () => {
    useWindowStore.getState().openWindow('projects')

    expect(sessionStorage.getItem('murha-window-layout')).toContain('projects')
    expect(localStorage.getItem('murha-window-layout')).toBeNull()
  })

  it('numbers windows saved before pids existed', async () => {
    sessionStorage.setItem(
      'murha-window-layout',
      JSON.stringify({
        version: 0,
        state: {
          windows: [
            { id: 'a', app: 'about.txt', x: 0, y: 0, width: 1, height: 1 },
            { id: 'b', app: 'terminal', x: 0, y: 0, width: 1, height: 1 },
          ],
          activeWindowId: 'b',
          nextZIndex: 3,
          seeded: true,
        },
      }),
    )

    await useWindowStore.persist.rehydrate()

    const state = useWindowStore.getState()
    expect(state.windows.map((window) => window.pid)).toEqual([1, 2])
    expect(state.nextPid).toBe(3)
  })

  it('drops the title that windows were saved with before', async () => {
    const saved = { x: 0, y: 0, width: 1, height: 1, zIndex: 1 }
    sessionStorage.setItem(
      'murha-window-layout',
      JSON.stringify({
        version: 1,
        state: {
          windows: [{ ...saved, id: 'a', pid: 7, app: 'contact', title: 'x' }],
          activeWindowId: 'a',
          nextZIndex: 2,
          nextPid: 8,
          seeded: true,
        },
      }),
    )

    await useWindowStore.persist.rehydrate()

    const [window] = useWindowStore.getState().windows
    expect(window).not.toHaveProperty('title')
    expect(window).toEqual(expect.objectContaining({ id: 'a', pid: 7 }))
    expect(useWindowStore.getState().nextPid).toBe(8)
  })

  it('forgets the layout on reboot, so the next desktop starts over', () => {
    useWindowStore.getState().openWindow('projects')
    forgetWindows()

    expect(sessionStorage.getItem('murha-window-layout')).toBeNull()
  })

  it('keeps contact above about.txt even when about.txt is focused', () => {
    const contact = useWindowStore.getState().openWindow('contact')
    const about = useWindowStore.getState().openWindow('about.txt')
    const zOf = (id: string) =>
      useWindowStore.getState().windows.find((window) => window.id === id)!
        .zIndex

    expect(zOf(contact)).toBeGreaterThan(zOf(about))

    useWindowStore.getState().focusWindow(about)
    expect(useWindowStore.getState().activeWindowId).toBe(about)
    expect(zOf(contact)).toBeGreaterThan(zOf(about))
  })

  it('stacks every other pair by focus, about.txt and the terminal too', () => {
    const about = useWindowStore.getState().openWindow('about.txt')
    const terminal = useWindowStore.getState().openWindow('terminal')
    const contact = useWindowStore.getState().openWindow('contact')
    const zOf = (id: string) =>
      useWindowStore.getState().windows.find((window) => window.id === id)!
        .zIndex

    useWindowStore.getState().focusWindow(terminal)
    expect(zOf(terminal)).toBeGreaterThan(zOf(about))
    expect(zOf(terminal)).toBeGreaterThan(zOf(contact))

    useWindowStore.getState().focusWindow(about)
    expect(zOf(about)).toBeGreaterThan(zOf(terminal))
  })

  it('makes the placement marked active the active window when seeding', () => {
    useWindowStore.setState({ seeded: false })
    const layout = { x: 0, y: 0, width: 400, height: 300 }
    useWindowStore.getState().seedWindows([
      { app: 'terminal', layout, active: true },
      { app: 'contact', layout },
    ])

    const { windows, activeWindowId } = useWindowStore.getState()
    expect(activeWindowId).toBe(windows[0].id)
    expect(windows[1].zIndex).toBeGreaterThan(windows[0].zIndex)
  })
})
