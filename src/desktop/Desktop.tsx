import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { useWindowStore } from '@/wm/windowStore'
import { Window } from '@/wm/Window'
import styles from './Desktop.module.css'

export function Desktop() {
  const windows = useWindowStore((state) => state.windows)
  const activeWindowId = useWindowStore((state) => state.activeWindowId)
  const closeWindow = useWindowStore((state) => state.closeWindow)
  const resetLayout = useWindowStore((state) => state.resetLayout)
  const openWindow = useWindowStore((state) => state.openWindow)
  const focusWindow = useWindowStore((state) => state.focusWindow)
  const [clock, setClock] = useState(() => formatClock(new Date()))
  const [startOpen, setStartOpen] = useState(false)
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([])
  const apps = [
    ['projects/', 'projects'],
    ['experience/', 'experience'],
    ['about.txt', 'about.txt'],
    ['terminal', 'terminal'],
    ['contact', 'contact'],
    ['cv.pdf', 'cv.pdf'],
  ]

  useEffect(() => {
    const timer = window.setInterval(
      () => setClock(formatClock(new Date())),
      30_000,
    )
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || activeWindowId === null) return
      closeWindow(activeWindowId)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeWindowId, closeWindow])

  function handleIconKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (event.key === 'Enter') {
      openWindow(apps[index][1])
      return
    }

    let nextIndex = index
    if (event.key === 'ArrowLeft')
      nextIndex = index % 2 === 0 ? index : index - 1
    if (event.key === 'ArrowRight')
      nextIndex = index % 2 === 1 ? index : index + 1
    if (event.key === 'ArrowUp') nextIndex = Math.max(0, index - 2)
    if (event.key === 'ArrowDown')
      nextIndex = Math.min(apps.length - 1, index + 2)

    if (nextIndex === index) return
    event.preventDefault()
    iconRefs.current[nextIndex]?.focus()
  }

  return (
    <main className={styles.desktop} aria-label="desktop">
      <nav className={styles.icons} aria-label="Desktop applications">
        {apps.map(([label, app], index) => (
          <button
            key={app}
            ref={(element) => {
              iconRefs.current[index] = element
            }}
            type="button"
            className={styles.icon}
            onDoubleClick={() => openWindow(app)}
            onKeyDown={(event) => handleIconKeyDown(event, index)}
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
      <footer className={styles.taskbar} aria-label="Taskbar">
        {startOpen && (
          <nav className={styles.startMenu} aria-label="Start menu">
            <div className={styles.startMenuTitle}>APPLICATIONS</div>
            {apps.map(([label, app]) => (
              <button
                key={app}
                type="button"
                className={styles.startMenuItem}
                onClick={() => {
                  openWindow(app)
                  setStartOpen(false)
                }}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className={styles.startMenuItem}
              onClick={() => {
                const url = new URL(window.location.href)
                url.searchParams.set('boot', '1')
                window.location.assign(url)
              }}
            >
              Restart boot
            </button>
          </nav>
        )}
        <button
          type="button"
          className={styles.startButton}
          aria-expanded={startOpen}
          onClick={() => setStartOpen((open) => !open)}
        >
          START
        </button>
        <div className={styles.openWindows} aria-label="Open windows">
          {windows.map((window) => (
            <button
              key={window.id}
              type="button"
              className={styles.taskButton}
              data-active={window.id === activeWindowId}
              aria-pressed={window.id === activeWindowId}
              onClick={() => focusWindow(window.id)}
            >
              {window.title}
            </button>
          ))}
        </div>
        <time className={styles.clock} dateTime={clock}>
          {clock}
        </time>
      </footer>
    </main>
  )
}

function formatClock(date: Date) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}
