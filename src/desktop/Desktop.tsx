import {
  type CSSProperties,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { desktopApps, desktopIcons, windowTitle } from '@/apps/apps'
import { isTyping } from '@/lib/isTyping'
import { NARROW } from '@/lib/useMediaQuery'
import { goTo } from '@/router/goTo'
import { routePath } from '@/router/route'
import { strings } from '@/strings'
import { useHistorySync } from '@/router/useHistorySync'
import { useWindowStore } from '@/wm/windowStore'
import { Window } from '@/wm/Window'
import { defaultWindows } from './defaultWindows'
import { reboot } from './reboot'
import styles from './Desktop.module.css'

type Point = { x: number; y: number }
type Box = { left: number; top: number; width: number; height: number }

export function Desktop() {
  const windows = useWindowStore((state) => state.windows)
  const activeWindowId = useWindowStore((state) => state.activeWindowId)
  const closeWindow = useWindowStore((state) => state.closeWindow)
  const resetLayout = useWindowStore((state) => state.resetLayout)
  const openWindow = useWindowStore((state) => state.openWindow)
  const focusWindow = useWindowStore((state) => state.focusWindow)
  const seedWindows = useWindowStore((state) => state.seedWindows)
  const launching = useWindowStore((state) => state.launching)
  const [clock, setClock] = useState(() => formatClock(new Date()))
  const [startOpen, setStartOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [marquee, setMarquee] = useState<Box | null>(null)
  const marqueeStart = useRef<Point | null>(null)
  const desktopRef = useRef<HTMLElement>(null)
  const surfaceRefs = useRef<(HTMLElement | null)[]>([])
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    // a phone starts on the icons: windows there are sheets over everything
    const narrow = window.matchMedia?.(NARROW).matches ?? false
    seedWindows(
      narrow ? [] : defaultWindows(window.innerWidth, window.innerHeight),
    )
  }, [seedWindows])
  // after the seeding, so a link to a project opens its card on top
  useHistorySync()

  const selecting = marquee !== null
  useEffect(() => {
    if (!selecting) return
    const block = (event: Event) => event.preventDefault()
    document.addEventListener('selectstart', block)
    return () => document.removeEventListener('selectstart', block)
  }, [selecting])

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

  // from anywhere on the desktop, unless it is typed in a field: C opens
  // the CV, L the plain list of everything
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (isTyping(event.target)) return
      const key = event.key.toLowerCase()
      if (key === 'c') openWindow('cv.pdf')
      else if (key === 'l') goTo(routePath({ name: 'list' }))
      else return
      event.preventDefault()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [openWindow])

  function handleIconKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (event.key === 'Enter') {
      openWindow(desktopIcons[index].id)
      return
    }

    let nextIndex = index
    if (event.key === 'ArrowLeft')
      nextIndex = index % 2 === 0 ? index : index - 1
    if (event.key === 'ArrowRight')
      nextIndex = index % 2 === 1 ? index : index + 1
    if (event.key === 'ArrowUp') nextIndex = Math.max(0, index - 2)
    if (event.key === 'ArrowDown')
      nextIndex = Math.min(desktopIcons.length - 1, index + 2)

    if (nextIndex === index) return
    event.preventDefault()
    iconRefs.current[nextIndex]?.focus()
  }

  function pointOf(event: ReactPointerEvent<HTMLElement>): Point {
    const origin = desktopRef.current?.getBoundingClientRect()
    return {
      x: event.clientX - (origin?.left ?? 0),
      y: event.clientY - (origin?.top ?? 0),
    }
  }

  /** Dragging on empty desktop draws a selection box, like a real one. */
  function startMarquee(event: ReactPointerEvent<HTMLElement>) {
    if (event.button > 0) return
    if (!surfaceRefs.current.includes(event.target as HTMLElement)) return

    // the press belongs to the box: without this the browser starts a text
    // selection that runs over every window it crosses
    event.preventDefault()
    document.getSelection()?.removeAllRanges()
    setStartOpen(false)
    const start = pointOf(event)
    marqueeStart.current = start
    setSelected([])
    setMarquee({ left: start.x, top: start.y, width: 0, height: 0 })
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function moveMarquee(event: ReactPointerEvent<HTMLElement>) {
    const start = marqueeStart.current
    if (!start) return

    const end = pointOf(event)
    const box = {
      left: Math.min(start.x, end.x),
      top: Math.min(start.y, end.y),
      width: Math.abs(end.x - start.x),
      height: Math.abs(end.y - start.y),
    }
    setMarquee(box)

    const origin = desktopRef.current?.getBoundingClientRect()
    const screenBox = {
      ...box,
      left: box.left + (origin?.left ?? 0),
      top: box.top + (origin?.top ?? 0),
    }
    setSelected(
      desktopIcons
        .filter((_app, index) => {
          const icon = iconRefs.current[index]?.getBoundingClientRect()
          return icon ? overlaps(screenBox, icon) : false
        })
        .map((app) => app.id),
    )
  }

  function endMarquee(event: ReactPointerEvent<HTMLElement>) {
    if (!marqueeStart.current) return
    marqueeStart.current = null
    setMarquee(null)
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <main
      ref={(element) => {
        desktopRef.current = element
        surfaceRefs.current[0] = element
      }}
      className={styles.desktop}
      data-selecting={selecting}
      aria-label="desktop"
      onPointerDown={startMarquee}
      onPointerMove={moveMarquee}
      onPointerUp={endMarquee}
      onPointerCancel={endMarquee}
    >
      {/* the first Tab: everything on the site as plain text, no windows */}
      <a className={styles.skipLink} href={routePath({ name: 'list' })}>
        {strings.list.skipLink}
      </a>
      <nav
        ref={(element) => {
          surfaceRefs.current[1] = element
        }}
        className={styles.icons}
        aria-label="Desktop applications"
      >
        {desktopIcons.map((app, index) => (
          <button
            key={app.id}
            ref={(element) => {
              iconRefs.current[index] = element
            }}
            type="button"
            className={styles.icon}
            data-selected={selected.includes(app.id)}
            onDoubleClick={() => openWindow(app.id)}
            onKeyDown={(event) => handleIconKeyDown(event, index)}
            onClick={(event) => {
              setSelected([app.id])
              if (event.detail === 1) event.currentTarget.focus()
            }}
            aria-label={`Open ${app.label}`}
          >
            <span className={styles.iconGlyph} aria-hidden="true">
              {app.glyph}
            </span>
            <span className={styles.iconLabel}>{app.label}</span>
          </button>
        ))}
      </nav>
      {marquee && (
        <div
          className={styles.marquee}
          style={marquee}
          aria-hidden="true"
          data-testid="marquee"
        />
      )}
      <button
        type="button"
        className={styles.resetLayout}
        onClick={resetLayout}
      >
        Reset layout
      </button>
      <div
        ref={(element) => {
          surfaceRefs.current[2] = element
        }}
        className={styles.workspace}
      >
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
            {desktopApps.map((app) => (
              <button
                key={app.id}
                type="button"
                className={styles.startMenuItem}
                onClick={() => {
                  openWindow(app.id)
                  setStartOpen(false)
                }}
              >
                {app.label}
              </button>
            ))}
            <a
              className={styles.startMenuItem}
              href={routePath({ name: 'list' })}
            >
              Plain list
            </a>
            <button
              type="button"
              className={styles.startMenuItem}
              onClick={reboot}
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
              data-launching={window.id in launching || undefined}
              style={
                window.id in launching
                  ? ({
                      '--launch-delay': `${launching[window.id]}ms`,
                    } as CSSProperties)
                  : undefined
              }
              aria-pressed={window.id === activeWindowId}
              onClick={() => focusWindow(window.id)}
            >
              {windowTitle(window.app, window.props)}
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

function overlaps(box: Box, rect: DOMRect) {
  return (
    box.left < rect.right &&
    box.left + box.width > rect.left &&
    box.top < rect.bottom &&
    box.top + box.height > rect.top
  )
}

function formatClock(date: Date) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}
