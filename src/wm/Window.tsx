import type { CSSProperties } from 'react'
import { WindowChrome } from '@/ui/WindowChrome'
import type { DesktopWindow } from './windowStore'
import { useWindowStore } from './windowStore'
import styles from './Window.module.css'

type WindowProps = {
  window: DesktopWindow
  active: boolean
}

export function Window({ window, active }: WindowProps) {
  const closeWindow = useWindowStore((state) => state.closeWindow)
  const focusWindow = useWindowStore((state) => state.focusWindow)
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow)
  const toggleMaximizeWindow = useWindowStore(
    (state) => state.toggleMaximizeWindow,
  )

  if (window.minimized) return null

  const position = {
    zIndex: window.zIndex,
  } as CSSProperties

  function handleControl(control: 'minimize' | 'maximize' | 'close') {
    if (control === 'close') closeWindow(window.id)
    if (control === 'minimize') minimizeWindow(window.id)
    if (control === 'maximize') toggleMaximizeWindow(window.id)
  }

  const classes = [styles.window, window.maximized ? styles.maximized : '']
    .filter(Boolean)
    .join(' ')

  return (
    <article
      className={classes}
      style={position}
      data-active={active}
      onPointerDown={() => focusWindow(window.id)}
    >
      <WindowChrome
        title={window.title}
        className={styles.chrome}
        onControl={handleControl}
      >
        <p>{window.app}</p>
      </WindowChrome>
    </article>
  )
}
