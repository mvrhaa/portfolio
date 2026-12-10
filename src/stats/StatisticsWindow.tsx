import { useEffect, useMemo, useRef } from 'react'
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
import { summaryLine } from './summary'
import { useElementSize } from './useElementSize'
import { useStats } from './useStats'
import { findView } from './views'
import type { Guide, ViewName } from './views/types'
import styles from './StatisticsWindow.module.css'

type StatisticsWindowProps = {
  slug: string
  /** the view to open with: clock when it is not given */
  view?: string
}

/** The git history of a project, drawn as points. */
export default function StatisticsWindow({
  slug,
  view,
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

  return <StatsPicture stats={state.stats} view={view} />
}

/** What is on the canvas now, where a morph to the next view starts. */
type Shown = {
  view: ViewName
  positions: Float32Array
  guides: readonly Guide[]
}

function StatsPicture({ stats, view }: { stats: Stats; view?: string }) {
  const text = strings.stats
  const shown = findView(view)
  const reducedMotion = usePrefersReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onCanvas = useRef<Shown | null>(null)
  const { width, height } = useElementSize(stageRef)
  const points = useMemo(() => buildPoints(stats), [stats])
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

  return (
    <div className={styles.window}>
      <header className={styles.head}>
        <p>
          <span className={styles.dim}>{text.prompt}</span>
        </p>
        <p className={styles.dim}>{text.views[shown.name].caption}</p>
      </header>
      <p className={styles.summary}>{summaryLine(stats)}</p>
      <div ref={stageRef} className={styles.stage}>
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>
      <footer className={styles.foot}>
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
