import { useRef, type PointerEvent } from 'react'
import { resizeBounds, TASKBAR_HEIGHT, type Edge } from './geometry'
import type { DesktopWindow, WindowLayout } from './windowStore'
import { useWindowStore } from './windowStore'
import type { DragHandlers } from './useWindowDrag'

type Pull = { edge: Edge; x: number; y: number; start: WindowLayout }

/**
 * Resizes a window by its sides and corners, like any desktop OS: pull a
 * side for one dimension, a corner for both.
 */
export function useWindowResize(
  window: DesktopWindow,
): (edge: Edge) => DragHandlers {
  const setWindowBounds = useWindowStore((state) => state.setWindowBounds)
  const pull = useRef<Pull | null>(null)

  function end(event: PointerEvent<HTMLElement>) {
    if (!pull.current) return
    pull.current = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (edge) => ({
    onPointerDown: (event) => {
      if (window.maximized || event.button > 0) return

      // no text selection while the window changes size
      event.preventDefault()
      pull.current = {
        edge,
        x: event.clientX,
        y: event.clientY,
        start: {
          x: window.x,
          y: window.y,
          width: window.width,
          height: window.height,
        },
      }
      event.currentTarget.setPointerCapture?.(event.pointerId)
    },
    onPointerMove: (event) => {
      const current = pull.current
      if (!current) return

      setWindowBounds(
        window.id,
        resizeBounds(
          current.start,
          current.edge,
          // whole pixels, even on a zoomed or scaled screen
          Math.round(event.clientX - current.x),
          Math.round(event.clientY - current.y),
          {
            width: globalThis.innerWidth,
            height: globalThis.innerHeight - TASKBAR_HEIGHT,
          },
        ),
      )
    },
    onPointerUp: end,
    onPointerCancel: end,
  })
}
