import { strings } from '@/strings'
import { summaryLine } from './summary'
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

  return (
    <div className={styles.window}>
      <header className={styles.head}>
        <p>
          <span className={styles.dim}>{text.prompt}</span>
        </p>
      </header>
      <p className={styles.summary}>{summaryLine(state.stats)}</p>
      <div className={styles.stage} />
    </div>
  )
}
