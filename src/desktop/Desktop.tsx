import { useWindowStore } from '@/wm/windowStore'
import { Window } from '@/wm/Window'
import styles from './Desktop.module.css'

export function Desktop() {
  const windows = useWindowStore((state) => state.windows)
  const activeWindowId = useWindowStore((state) => state.activeWindowId)

  return (
    <main className={styles.desktop} aria-label="desktop">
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
