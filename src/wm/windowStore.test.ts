import { beforeEach, describe, expect, it } from 'vitest'
import { useWindowStore } from './windowStore'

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
        x: 72,
        y: 56,
      }),
    )
    expect(state.windows[1]).toEqual(
      expect.objectContaining({
        width: 760,
        height: 480,
        x: 124,
        y: 100,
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
        x: 72,
        y: 56,
        width: 720,
        height: 480,
        maximized: false,
        minimized: false,
      }),
    )
  })
})
