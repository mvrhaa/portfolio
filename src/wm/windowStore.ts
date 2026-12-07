import { create } from 'zustand'
import { persist } from 'zustand/middleware'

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
  width: number
  height: number
  zIndex: number
}

export type WindowLayout = {
  width: number
  height: number
  x: number
  y: number
}

export const windowLayouts: Record<string, WindowLayout> = {
  projects: { width: 720, height: 480, x: 72, y: 56 },
  experience: { width: 680, height: 440, x: 112, y: 88 },
  'about.txt': { width: 600, height: 420, x: 152, y: 120 },
  terminal: { width: 760, height: 480, x: 96, y: 72 },
  contact: { width: 520, height: 360, x: 180, y: 140 },
  'cv.pdf': { width: 620, height: 480, x: 132, y: 96 },
}

const defaultLayout: WindowLayout = {
  width: 560,
  height: 360,
  x: 64,
  y: 64,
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
  resetLayout: () => void
}

export const useWindowStore = create<WindowStore>()(
  persist(
    (set, get) => ({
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
        const layout = windowLayouts[app] ?? defaultLayout
        const cascadeOffset = 28 * get().windows.length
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
              x: layout.x + cascadeOffset,
              y: layout.y + cascadeOffset,
              width: layout.width,
              height: layout.height,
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
              window.id === id
                ? { ...window, minimized: false, zIndex }
                : window,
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
            window.id === id
              ? { ...window, maximized: !window.maximized }
              : window,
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
      resetLayout: () =>
        set((state) => ({
          windows: state.windows.map((window, index) => {
            const layout = windowLayouts[window.app] ?? defaultLayout
            const cascadeOffset = 28 * index
            return {
              ...window,
              x: layout.x + cascadeOffset,
              y: layout.y + cascadeOffset,
              width: layout.width,
              height: layout.height,
              maximized: false,
              minimized: false,
            }
          }),
        })),
    }),
    {
      name: 'murha-window-layout',
      partialize: (state) => ({
        windows: state.windows,
        activeWindowId: state.activeWindowId,
        nextZIndex: state.nextZIndex,
      }),
    },
  ),
)
