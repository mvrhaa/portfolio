import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type WindowId = string

export type DesktopWindow = {
  id: WindowId
  /** a short number for the terminal's ps and kill, never reused in a visit */
  pid: number
  app: string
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

// every window opens to the right of the desktop icons (232px wide)
export const windowLayouts: Record<string, WindowLayout> = {
  projects: { width: 720, height: 480, x: 248, y: 40 },
  project: { width: 600, height: 660, x: 520, y: 24 },
  stats: { width: 720, height: 560, x: 248, y: 24 },
  demo: { width: 720, height: 520, x: 248, y: 24 },
  experience: { width: 680, height: 440, x: 288, y: 72 },
  'about.txt': { width: 600, height: 420, x: 328, y: 104 },
  terminal: { width: 760, height: 480, x: 272, y: 56 },
  contact: { width: 520, height: 96, x: 356, y: 124 },
  gmail: { width: 360, height: 96, x: 396, y: 228 },
  'achievements.txt': { width: 560, height: 340, x: 316, y: 96 },
  'now.json': { width: 560, height: 200, x: 344, y: 120 },
  'system.info': { width: 640, height: 300, x: 320, y: 96 },
  'cv.pdf': { width: 640, height: 640, x: 300, y: 16 },
}

export type WindowPlacement = {
  app: string
  layout: WindowLayout
  /** the one to type into; otherwise the last one opened is active */
  active?: boolean
  /** ms after the desktop shows that the window launches, like an app starting */
  launchDelay?: number
}

/**
 * Windows that stay right above another one whatever is focused: contact
 * lies on about.txt like a note, so it can be tucked into its corner and
 * does not go behind it when about.txt is clicked. Every other pair of
 * windows stacks by which was focused last.
 */
export const stackedAbove: Record<string, string> = { contact: 'about.txt' }

/** Puts a window on top, then whatever is stacked above it. */
function bringToFront(
  windows: DesktopWindow[],
  id: WindowId,
  nextZIndex: number,
): { windows: DesktopWindow[]; nextZIndex: number } {
  const target = windows.find((window) => window.id === id)
  let zIndex = nextZIndex
  const raised = new Map<WindowId, number>([[id, zIndex++]])
  for (const window of windows) {
    if (target && stackedAbove[window.app] === target.app) {
      raised.set(window.id, zIndex++)
    }
  }

  return {
    windows: windows.map((window) => {
      const z = raised.get(window.id)
      return z === undefined ? window : { ...window, zIndex: z }
    }),
    nextZIndex: zIndex,
  }
}

const defaultLayout: WindowLayout = {
  width: 560,
  height: 360,
  x: 248,
  y: 64,
}

type WindowStore = {
  windows: DesktopWindow[]
  activeWindowId: WindowId | null
  nextZIndex: number
  nextPid: number
  /** the first desktop of a session opens a few windows by itself */
  seeded: boolean
  /** seeded windows still waiting to launch, with their delay in ms */
  launching: Record<WindowId, number>
  openWindow: (
    app: string,
    props?: Record<string, unknown>,
    layout?: WindowLayout,
  ) => WindowId
  seedWindows: (placements: WindowPlacement[]) => void
  finishLaunch: (id: WindowId) => void
  closeWindow: (id: WindowId) => void
  focusWindow: (id: WindowId) => void
  minimizeWindow: (id: WindowId) => void
  toggleMaximizeWindow: (id: WindowId) => void
  setWindowPosition: (id: WindowId, x: number, y: number) => void
  setWindowBounds: (id: WindowId, bounds: WindowLayout) => void
  resetWindows: () => void
  resetLayout: () => void
}

type PersistedWindows = Pick<
  WindowStore,
  'windows' | 'activeWindowId' | 'nextZIndex' | 'nextPid' | 'seeded'
>

export const useWindowStore = create<WindowStore>()(
  persist(
    (set, get) => ({
      windows: [],
      activeWindowId: null,
      nextZIndex: 1,
      nextPid: 1,
      seeded: false,
      launching: {},

      openWindow: (app, props, placement) => {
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
        const layout = placement ?? windowLayouts[app] ?? defaultLayout
        const cascadeOffset = placement ? 0 : 28 * get().windows.length
        set((state) => ({
          ...bringToFront(
            [
              ...state.windows,
              {
                id,
                pid: state.nextPid,
                app,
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
            id,
            state.nextZIndex,
          ),
          activeWindowId: id,
          nextPid: state.nextPid + 1,
        }))
        return id
      },

      seedWindows: (placements) => {
        if (get().seeded) return
        const ids = placements.map(({ app, layout }) =>
          get().openWindow(app, undefined, layout),
        )
        const active = placements.findIndex((placement) => placement.active)
        const launching: Record<WindowId, number> = {}
        placements.forEach(({ launchDelay }, index) => {
          if (launchDelay !== undefined) launching[ids[index]] = launchDelay
        })
        set({
          seeded: true,
          launching,
          // the active one keeps its place in the stack
          ...(active >= 0 && { activeWindowId: ids[active] }),
        })
      },

      finishLaunch: (id) => {
        set((state) => {
          if (!(id in state.launching)) return state
          const launching = { ...state.launching }
          delete launching[id]
          return { launching }
        })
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

          const restored = state.windows.map((window) =>
            window.id === id ? { ...window, minimized: false } : window,
          )
          return {
            ...bringToFront(restored, id, state.nextZIndex),
            activeWindowId: id,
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

      setWindowBounds: (id, bounds) => {
        set((state) => ({
          windows: state.windows.map((window) =>
            window.id === id ? { ...window, ...bounds } : window,
          ),
        }))
      },

      resetWindows: () =>
        set({
          windows: [],
          activeWindowId: null,
          nextZIndex: 1,
          nextPid: 1,
          launching: {},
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
      // the layout lives for one visit only: a new visit starts clean
      storage: createJSONStorage(() => sessionStorage),
      version: 2,
      partialize: (state) => ({
        windows: state.windows,
        activeWindowId: state.activeWindowId,
        nextZIndex: state.nextZIndex,
        nextPid: state.nextPid,
        seeded: state.seeded,
      }),
      // version 0 saved windows without a pid; versions 0 and 1 saved a
      // title too, which the title bar now works out from the app
      migrate: (persisted, version) => {
        const state = persisted as PersistedWindows
        const windows = state.windows.map((saved, index) => {
          const window: DesktopWindow & { title?: string } = { ...saved }
          delete window.title
          return version > 0 ? window : { ...window, pid: index + 1 }
        })
        return version > 0
          ? { ...state, windows }
          : { ...state, windows, nextPid: windows.length + 1 }
      },
    },
  ),
)

/** The next desktop opens the first-visit windows again, as after a boot. */
export function forgetWindows() {
  useWindowStore.persist.clearStorage()
}
