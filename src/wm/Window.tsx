import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { WindowChrome } from '@/ui/WindowChrome'
import type { DesktopWindow } from './windowStore'
import { useWindowStore } from './windowStore'
import styles from './Window.module.css'

type WindowProps = {
  window: DesktopWindow
  active: boolean
}

export function Window({ window, active }: WindowProps) {
  const dragOffset = useRef({ x: 0, y: 0 })
  const dragging = useRef(false)
  const articleRef = useRef<HTMLElement>(null)
  const closeWindow = useWindowStore((state) => state.closeWindow)
  const focusWindow = useWindowStore((state) => state.focusWindow)
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow)
  const toggleMaximizeWindow = useWindowStore(
    (state) => state.toggleMaximizeWindow,
  )
  const setWindowPosition = useWindowStore((state) => state.setWindowPosition)

  if (window.minimized) return null

  const position = (
    window.maximized
      ? { zIndex: window.zIndex }
      : {
          zIndex: window.zIndex,
          left: window.x,
          top: window.y,
          width: window.width,
          height: window.height,
        }
  ) as CSSProperties

  function handleControl(control: 'minimize' | 'maximize' | 'close') {
    if (control === 'close') closeWindow(window.id)
    if (control === 'minimize') minimizeWindow(window.id)
    if (control === 'maximize') toggleMaximizeWindow(window.id)
  }

  function startDrag(event: PointerEvent<HTMLHeadingElement>) {
    if (window.maximized) return
    dragging.current = true
    dragOffset.current = {
      x: event.clientX - window.x,
      y: event.clientY - window.y,
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLHeadingElement>) {
    if (!dragging.current || window.maximized) return

    const rect = articleRef.current?.getBoundingClientRect()
    const width = rect?.width ?? 560
    const maxX = Math.max(0, globalThis.innerWidth - width)
    const maxY = Math.max(0, globalThis.innerHeight - 48)
    const x = Math.min(maxX, Math.max(0, event.clientX - dragOffset.current.x))
    const y = Math.min(maxY, Math.max(0, event.clientY - dragOffset.current.y))

    setWindowPosition(window.id, x, y)
  }

  function endDrag(event: PointerEvent<HTMLHeadingElement>) {
    dragging.current = false
    event.currentTarget.releasePointerCapture?.(event.pointerId)
  }

  const classes = [styles.window, window.maximized ? styles.maximized : '']
    .filter(Boolean)
    .join(' ')

  return (
    <article
      ref={articleRef}
      className={classes}
      style={position}
      data-active={active}
      aria-current={active ? 'true' : undefined}
      tabIndex={active ? 0 : -1}
      onFocus={() => focusWindow(window.id)}
      onPointerDown={() => focusWindow(window.id)}
    >
      <WindowChrome
        title={window.title}
        className={styles.chrome}
        onControl={handleControl}
        onTitlePointerDown={startDrag}
        onTitlePointerMove={moveDrag}
        onTitlePointerUp={endDrag}
      >
        <p>{window.app}</p>
      </WindowChrome>
    </article>
  )
}
