import { useRef, type PointerEvent, type RefObject } from 'react'
import { TASKBAR_HEIGHT } from './geometry'
import type { DesktopWindow } from './windowStore'
import { useWindowStore } from './windowStore'

export type DragHandlers = {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void
  onPointerMove: (event: PointerEvent<HTMLElement>) => void
  onPointerUp: (event: PointerEvent<HTMLElement>) => void
  onPointerCancel: (event: PointerEvent<HTMLElement>) => void
}

/** Moves a window while the pointer is held on its handle (a title bar). */
export function useWindowDrag(
  window: DesktopWindow,
  frameRef: RefObject<HTMLElement | null>,
): DragHandlers {
  const setWindowPosition = useWindowStore((state) => state.setWindowPosition)
  const offset = useRef<{ x: number; y: number } | null>(null)

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (window.maximized || event.button > 0) return
    // the buttons in the handle (close, minimize…) are not part of it
    if ((event.target as Element).closest('button')) return

    // no text selection or native drag while moving the window
    event.preventDefault()
    offset.current = {
      x: event.clientX - window.x,
      y: event.clientY - window.y,
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!offset.current) return

    const width = frameRef.current?.getBoundingClientRect().width ?? 0
    const maxX = Math.max(0, globalThis.innerWidth - (width || window.width))
    // the title bar never goes under the taskbar
    const maxY = Math.max(0, globalThis.innerHeight - TASKBAR_HEIGHT - 56)
    const x = Math.min(maxX, Math.max(0, event.clientX - offset.current.x))
    const y = Math.min(maxY, Math.max(0, event.clientY - offset.current.y))

    setWindowPosition(window.id, x, y)
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (!offset.current) return
    offset.current = null
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
  }
}
