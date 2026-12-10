import { useEffect, useMemo, useRef } from 'react'
import type { Stats } from '@/content/schema'
import { strings } from '@/strings'
import { buildPoints } from './points'
import { drawPoints, fieldLayout, prepareCanvas, readPalette } from './renderer'
import { summaryLine } from './summary'
import { useElementSize } from './useElementSize'
import { useStats } from './useStats'
import styles from './StatisticsWindow.module.css'

type StatisticsWindowProps = {
  slug: string
}

/** The git history of a project, drawn as points. */
export default function StatisticsWindow({ slug }: StatisticsWindowProps) {
  const text = strings.stats
  const state = useStats(slug)

  if (state.status !== 'ready') {
    return (
      <p className={styles.dim}>
        {state.status === 'loading' ? text.loading : `${text.missing} ${slug}`}
      </p>
    )
  }

  return <StatsPicture stats={state.stats} />
}

function StatsPicture({ stats }: { stats: Stats }) {
  const text = strings.stats
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { width, height } = useElementSize(stageRef)
  const points = useMemo(() => buildPoints(stats), [stats])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = prepareCanvas(canvas, width, height, devicePixelRatio)
    if (!context) return
    const positions = fieldLayout(points, width, height)
    drawPoints(context, points, positions, readPalette(canvas))
  }, [points, width, height])

  return (
    <div className={styles.window}>
      <header className={styles.head}>
        <p>
          <span className={styles.dim}>{text.prompt}</span>
        </p>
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
