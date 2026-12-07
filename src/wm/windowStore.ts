import { create } from 'zustand'

export type WindowId = string

export type DesktopWindow = {
  id: WindowId
  app: string
  title: string
  props?: Record<string, unknown>
  minimized: boolean
  maximized: boolean
  x: number
  y: number
  zIndex: number
}

type WindowStore = {
  windows: DesktopWindow[]
  activeWindowId: WindowId | null
  nextZIndex: number
  openWindow: (app: string, props?: Record<string, unknown>) => WindowId
  closeWindow: (id: WindowId) => void
  focusWindow: (id: WindowId) => void
  minimizeWindow: (id: WindowId) => void
  toggleMaximizeWindow: (id: WindowId) => void
  setWindowPosition: (id: WindowId, x: number, y: number) => void
  resetWindows: () => void
}

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: [],
  activeWindowId: null,
  nextZIndex: 1,

  openWindow: (app, props) => {
    const existing = get().windows.find((window) => window.app === app)

    if (existing) {
      get().focusWindow(existing.id)
      set((state) => ({
        windows: state.windows.map((window) =>
          window.id === existing.id
            ? { ...window, props, minimized: false }
            : window,
        ),
      }))
      return existing.id
    }

    const id = `${app}-${crypto.randomUUID()}`
    set((state) => ({
      windows: [
        ...state.windows,
        {
          id,
          app,
          title: app,
          props,
          minimized: false,
          maximized: false,
          x: 64,
          y: 64,
          zIndex: state.nextZIndex,
        },
      ],
      activeWindowId: id,
      nextZIndex: state.nextZIndex + 1,
    }))
    return id
  },

  closeWindow: (id) => {
    set((state) => {
      const remaining = state.windows.filter((window) => window.id !== id)
      const activeWasClosed = state.activeWindowId === id
      const topWindow = remaining
        .filter((window) => !window.minimized)
        .sort((a, b) => b.zIndex - a.zIndex)[0]

      return {
        windows: remaining,
        activeWindowId: activeWasClosed
          ? (topWindow?.id ?? null)
          : state.activeWindowId,
      }
    })
  },

  focusWindow: (id) => {
    set((state) => {
      if (!state.windows.some((window) => window.id === id)) return state

      const zIndex = state.nextZIndex
      return {
        windows: state.windows.map((window) =>
          window.id === id ? { ...window, minimized: false, zIndex } : window,
        ),
        activeWindowId: id,
        nextZIndex: zIndex + 1,
      }
    })
  },

  minimizeWindow: (id) => {
    set((state) => {
      const minimized = state.windows.map((window) =>
        window.id === id ? { ...window, minimized: true } : window,
      )
      const activeWasMinimized = state.activeWindowId === id
      const topWindow = minimized
        .filter((window) => !window.minimized)
        .sort((a, b) => b.zIndex - a.zIndex)[0]

      return {
        windows: minimized,
        activeWindowId: activeWasMinimized
          ? (topWindow?.id ?? null)
          : state.activeWindowId,
      }
    })
  },

  toggleMaximizeWindow: (id) => {
    set((state) => ({
      windows: state.windows.map((window) =>
        window.id === id ? { ...window, maximized: !window.maximized } : window,
      ),
      activeWindowId: id,
    }))
  },

  setWindowPosition: (id, x, y) => {
    set((state) => ({
      windows: state.windows.map((window) =>
        window.id === id ? { ...window, x, y } : window,
      ),
    }))
  },

  resetWindows: () =>
    set({
      windows: [],
      activeWindowId: null,
      nextZIndex: 1,
    }),
}))
