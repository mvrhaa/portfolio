import { lazy, Suspense, useRef, type CSSProperties } from 'react'
import { About } from '@/apps/About'
import { Achievements } from '@/apps/Achievements'
import { Contact } from '@/apps/Contact'
import { Cv } from '@/apps/Cv'
import { Experience } from '@/apps/Experience'
import { Mail } from '@/apps/Mail'
import { Now } from '@/apps/Now'
import { SystemInfo } from '@/apps/SystemInfo'
import { ProjectCase } from '@/apps/ProjectCase'
import { Projects } from '@/apps/Projects'
import { isFullCase, projectSlug } from '@/apps/openProject'
import { useNarrow } from '@/lib/useMediaQuery'
import { windowTitle } from '@/apps/apps'
import { Terminal } from '@/apps/terminal/Terminal'
import { demoSlug } from '@/demos/openDemo'
import { statsSlug, statsView } from '@/stats/openStats'
import { WindowChrome } from '@/ui/WindowChrome'
import { EDGES } from './geometry'
import { useWindowDrag } from './useWindowDrag'
import { useWindowResize } from './useWindowResize'
import type { DesktopWindow } from './windowStore'
import { useWindowStore } from './windowStore'
import styles from './Window.module.css'

// the statistics and their drawing code load only when they are opened
const StatisticsWindow = lazy(() => import('@/stats/StatisticsWindow'))
// so do the demos, and only the player for the kind of demo that runs
const DemoWindow = lazy(() => import('@/demos/DemoWindow'))

type WindowProps = {
  window: DesktopWindow
  active: boolean
}

export function Window({ window, active }: WindowProps) {
  const frameRef = useRef<HTMLElement>(null)
  const closeWindow = useWindowStore((state) => state.closeWindow)
  const focusWindow = useWindowStore((state) => state.focusWindow)
  const minimizeWindow = useWindowStore((state) => state.minimizeWindow)
  const toggleMaximizeWindow = useWindowStore(
    (state) => state.toggleMaximizeWindow,
  )
  const launchDelay = useWindowStore((state) => state.launching[window.id])
  const finishLaunch = useWindowStore((state) => state.finishLaunch)
  const dragHandlers = useWindowDrag(window, frameRef)
  const resizeHandlers = useWindowResize(window)
  // on a phone every window is a sheet over the whole screen: nothing to
  // drag or resize, and back closes it
  const sheet = useNarrow()

  const position = (
    window.maximized || sheet
      ? { zIndex: window.zIndex }
      : {
          zIndex: window.zIndex,
          left: window.x,
          top: window.y,
          width: window.width,
          height: window.height,
        }
  ) as CSSProperties
  const launching = launchDelay !== undefined
  if (launching) {
    Object.assign(position, { '--launch-delay': `${launchDelay}ms` })
  }

  function handleControl(control: 'minimize' | 'maximize' | 'close') {
    if (control === 'close') closeWindow(window.id)
    if (control === 'minimize') minimizeWindow(window.id)
    if (control === 'maximize') toggleMaximizeWindow(window.id)
  }

  const classes = [
    styles.window,
    window.maximized && styles.maximized,
    sheet && styles.sheet,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article
      ref={frameRef}
      className={classes}
      style={position}
      // a minimized window stays mounted, so the terminal keeps its history
      hidden={window.minimized}
      data-active={active}
      // seeded windows start hidden and pop up one by one after the boot
      data-launching={launching || undefined}
      onAnimationEnd={(event) => {
        if (launching && event.target === event.currentTarget) {
          finishLaunch(window.id)
        }
      }}
      aria-current={active ? 'true' : undefined}
      tabIndex={active ? 0 : -1}
      onFocus={() => {
        if (!active) focusWindow(window.id)
      }}
      onPointerDown={() => {
        if (!active) focusWindow(window.id)
      }}
    >
      <WindowChrome
        title={windowTitle(window.app, window.props)}
        className={styles.chrome}
        bodyClassName={window.app === 'terminal' ? styles.bareBody : undefined}
        onControl={handleControl}
        controls={sheet ? ['close'] : undefined}
        onBack={sheet ? () => closeWindow(window.id) : undefined}
        dragHandlers={sheet ? undefined : dragHandlers}
      >
        <AppContent window={window} active={active} />
      </WindowChrome>
      {!window.maximized &&
        !sheet &&
        EDGES.map((edge) => (
          <div
            key={edge}
            className={styles.resize}
            data-edge={edge}
            aria-hidden="true"
            {...resizeHandlers(edge)}
          />
        ))}
    </article>
  )
}

function AppContent({ window, active }: WindowProps) {
  if (window.app === 'terminal') {
    return <Terminal windowId={window.id} active={active} />
  }
  if (window.app === 'projects') {
    return <Projects frame={window} active={active} />
  }
  if (window.app === 'project') {
    return (
      <ProjectCase
        slug={projectSlug(window.props)}
        full={isFullCase(window.props)}
        active={active}
      />
    )
  }
  if (window.app === 'stats') {
    return (
      <Suspense fallback={null}>
        <StatisticsWindow
          slug={statsSlug(window.props)}
          view={statsView(window.props)}
          active={active}
        />
      </Suspense>
    )
  }
  if (window.app === 'demo') {
    return (
      <Suspense fallback={null}>
        <DemoWindow slug={demoSlug(window.props)} active={active} />
      </Suspense>
    )
  }
  if (window.app === 'about.txt') return <About />
  if (window.app === 'achievements.txt') return <Achievements />
  if (window.app === 'now.json') return <Now />
  if (window.app === 'system.info') return <SystemInfo />
  if (window.app === 'experience') return <Experience />
  if (window.app === 'cv.pdf') return <Cv />
  if (window.app === 'contact') return <Contact frame={window} />
  if (window.app === 'gmail') return <Mail />
  return <p>{window.app}</p>
}
