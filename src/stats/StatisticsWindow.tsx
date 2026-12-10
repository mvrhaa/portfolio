import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { Stats } from '@/content/schema'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { strings } from '@/strings'
import { guideAlphas, MORPH_MS, morphPositions } from './morph'
import { buildPoints } from './points'
import {
  drawGuides,
  drawLabels,
  drawPoints,
  prepareCanvas,
  readPalette,
} from './renderer'
import { showStatsView } from './openStats'
import { describeStats, pointGrid, readout } from './readout'
import { summaryLine } from './summary'
import { useElementSize } from './useElementSize'
import { useStats } from './useStats'
import { findView, neighbourView, views } from './views'
import type { Guide, View, ViewName } from './views/types'
import styles from './StatisticsWindow.module.css'

type StatisticsWindowProps = {
  slug: string
  /** the view to show: clock when it is not given */
  view?: string
  /** the front window: ← → and 1–4 switch the view */
  active?: boolean
}

/** The git history of a project, drawn as points. */
export default function StatisticsWindow({
  slug,
  view,
  active = false,
}: StatisticsWindowProps) {
  const text = strings.stats
  const state = useStats(slug)

  if (state.status !== 'ready') {
    return (
      <p className={styles.dim}>
        {state.status === 'loading' ? text.loading : `${text.missing} ${slug}`}
      </p>
    )
  }

  return (
    <StatsPicture stats={state.stats} slug={slug} view={view} active={active} />
  )
}

/** What is on the canvas now, where a morph to the next view starts. */
type Shown = {
  view: ViewName
  positions: Float32Array
  guides: readonly Guide[]
}

type StatsPictureProps = {
  stats: Stats
  slug: string
  view?: string
  active: boolean
}

function StatsPicture({ stats, slug, view, active }: StatsPictureProps) {
  const text = strings.stats
  const shown = findView(view)
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onCanvas = useRef<Shown | null>(null)
  const { width, height } = useElementSize(stageRef)
  const points = useMemo(() => buildPoints(stats), [stats])
  const [hovered, setHovered] = useState(-1)
  const summaryId = useId()
  // a minimized window is 0 × 0: nothing is laid out or drawn
  const layout = useMemo(
    () =>
      width > 0 && height > 0
        ? shown.layout(stats, points, width, height)
        : null,
    [stats, points, shown, width, height],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !layout) return
    const palette = readPalette(canvas)
    const paint = (
      positions: Float32Array,
      leaving: readonly Guide[],
      arriving: readonly Guide[],
      progress: number,
    ) => {
      const context = prepareCanvas(canvas, width, height, devicePixelRatio)
      if (!context) return
      const alpha = guideAlphas(progress)
      drawGuides(context, leaving, palette, alpha.leaving)
      drawGuides(context, arriving, palette, alpha.arriving)
      drawPoints(context, points, positions, palette)
      drawLabels(context, leaving, palette, alpha.leaving)
      drawLabels(context, arriving, palette, alpha.arriving)
    }
    const settle = () => {
      onCanvas.current = {
        view: shown.name,
        positions: layout.positions,
        guides: layout.guides,
      }
      paint(layout.positions, [], layout.guides, 1)
    }

    // the same view at a new size, a first paint or reduced motion: no flight
    const before = onCanvas.current
    if (
      !before ||
      before.view === shown.name ||
      before.positions.length !== layout.positions.length ||
      reducedMotion
    ) {
      settle()
      return
    }

    const from = before.positions
    const current = new Float32Array(from.length)
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / MORPH_MS)
      if (progress >= 1) {
        settle()
        return
      }
      morphPositions(from, layout.positions, points.delay, progress, current)
      // switched again mid-flight: the next morph starts from here
      onCanvas.current = {
        view: shown.name,
        positions: current,
        guides: layout.guides,
      }
      paint(current, before.guides, layout.guides, progress)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [layout, points, shown, width, height, reducedMotion])

  const findPoint = useMemo(
    () => (layout ? pointGrid(layout.positions) : null),
    [layout],
  )

  function hover(event: ReactPointerEvent<HTMLDivElement>) {
    if (!findPoint) return
    const box = event.currentTarget.getBoundingClientRect()
    setHovered(findPoint(event.clientX - box.left, event.clientY - box.top))
  }

  const marker =
    layout && hovered >= 0 && hovered < points.count
      ? {
          left: layout.positions[2 * hovered],
          top: layout.positions[2 * hovered + 1],
        }
      : undefined

  // in front, the window takes the keyboard from the card it was opened
  // from, so ← → switch views here instead of flipping projects there
  useEffect(() => {
    const root = rootRef.current
    if (active && root && !root.contains(document.activeElement)) {
      root.focus({ preventScroll: true })
    }
  }, [active])

  useEffect(() => {
    if (!active) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || isTyping(event.target)) return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      let next: View | undefined
      if (event.key === 'ArrowLeft') next = neighbourView(shown.name, -1)
      else if (event.key === 'ArrowRight') next = neighbourView(shown.name, 1)
      else if (/^[1-9]$/.test(event.key)) next = views[Number(event.key) - 1]
      if (!next) return
      event.preventDefault()
      showStatsView(slug, next.name)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [active, slug, shown])

  return (
    <div ref={rootRef} className={styles.window} tabIndex={-1}>
      <header className={styles.head}>
        <p>
          <span className={styles.dim}>
            {text.prompt} {text.viewFlag}
          </span>{' '}
          {shown.name}
        </p>
        <p className={styles.dim}>{text.views[shown.name].caption}</p>
      </header>
      <p className={styles.summary}>{summaryLine(stats)}</p>
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerMove={hover}
        onPointerLeave={() => setHovered(-1)}
      >
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          role="img"
          aria-label={text.views[shown.name].caption}
          aria-describedby={summaryId}
        />
        {marker && (
          <>
            <span className={styles.marker} style={marker} aria-hidden="true" />
            <p className={styles.readout} aria-hidden="true">
              {readout(stats, points, hovered)}
            </p>
          </>
        )}
      </div>
      <p id={summaryId} className={styles.srOnly}>
        {describeStats(stats)}
      </p>
      <footer className={styles.foot}>
        <div className={styles.chips} role="group" aria-label={text.viewsLabel}>
          {views.map((option, index) => (
            <button
              key={option.name}
              type="button"
              className={styles.chip}
              aria-pressed={option.name === shown.name}
              aria-keyshortcuts={String(index + 1)}
              onClick={() => showStatsView(slug, option.name)}
            >
              {text.views[option.name].label}
            </button>
          ))}
        </div>
        <Legend />
      </footer>
    </div>
  )
}

function Legend() {
  const text = strings.stats
  return (
    <ul className={styles.legend}>
      <li>
        <span className={styles.added} aria-hidden="true" />
        {text.added}
      </li>
      <li>
        <span className={styles.removed} aria-hidden="true" />
        {text.removed}
      </li>
    </ul>
  )
}

/** Arrows and digits typed into a field stay there. */
function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}
