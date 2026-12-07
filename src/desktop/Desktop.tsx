import { useEffect } from 'react'
import { useWindowStore } from '@/wm/windowStore'
import { Window } from '@/wm/Window'
import styles from './Desktop.module.css'

export function Desktop() {
  const windows = useWindowStore((state) => state.windows)
  const activeWindowId = useWindowStore((state) => state.activeWindowId)
  const closeWindow = useWindowStore((state) => state.closeWindow)
  const resetLayout = useWindowStore((state) => state.resetLayout)
  const openWindow = useWindowStore((state) => state.openWindow)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || activeWindowId === null) return
      closeWindow(activeWindowId)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeWindowId, closeWindow])

  return (
    <main className={styles.desktop} aria-label="desktop">
      <nav className={styles.icons} aria-label="Desktop applications">
        {[
          ['projects/', 'projects'],
          ['experience/', 'experience'],
          ['about.txt', 'about.txt'],
          ['terminal', 'terminal'],
          ['contact', 'contact'],
          ['cv.pdf', 'cv.pdf'],
        ].map(([label, app]) => (
          <button
            key={app}
            type="button"
            className={styles.icon}
            onDoubleClick={() => openWindow(app)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') openWindow(app)
            }}
            onClick={(event) => {
              if (event.detail === 1) event.currentTarget.focus()
            }}
            aria-label={`Open ${label}`}
          >
            <span className={styles.iconGlyph} aria-hidden="true">
              {label === 'cv.pdf' ? 'PDF' : app === 'terminal' ? '>_' : '[]'}
            </span>
            <span className={styles.iconLabel}>{label}</span>
          </button>
        ))}
      </nav>
      <button
        type="button"
        className={styles.resetLayout}
        onClick={resetLayout}
      >
        Reset layout
      </button>
      <div className={styles.workspace}>
        {windows.map((window) => (
          <Window
            key={window.id}
            window={window}
            active={window.id === activeWindowId}
          />
        ))}
      </div>
    </main>
  )
}
