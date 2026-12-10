import { useEffect, useMemo, useRef } from 'react'
import type { Stats } from '@/content/schema'
import { strings } from '@/strings'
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

function StatsPicture({ stats, view }: { stats: Stats; view?: string }) {
  const text = strings.stats
  const shown = findView(view)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { width, height } = useElementSize(stageRef)
  const points = useMemo(() => buildPoints(stats), [stats])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = prepareCanvas(canvas, width, height, devicePixelRatio)
    if (!context) return
    const palette = readPalette(canvas)
    const layout = shown.layout(stats, points, width, height)
    drawGuides(context, layout.guides, palette)
    drawPoints(context, points, layout.positions, palette)
    drawLabels(context, layout.guides, palette)
  }, [stats, points, shown, width, height])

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
      </footer>
    </div>
  )
}
