import { useEffect } from 'react'
import { useWindowStore } from '@/wm/windowStore'
import { Window } from '@/wm/Window'
import styles from './Desktop.module.css'

export function Desktop() {
  const windows = useWindowStore((state) => state.windows)
  const activeWindowId = useWindowStore((state) => state.activeWindowId)
  const closeWindow = useWindowStore((state) => state.closeWindow)
  const resetLayout = useWindowStore((state) => state.resetLayout)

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
