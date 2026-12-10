import { useEffect, useState } from 'react'
import type { Stats } from '@/content/schema'
import { loadStats } from '@/content/stats'

export type StatsState =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'ready'; stats: Stats }

/** The stats.json of a project, loaded when its window opens. */
export function useStats(slug: string): StatsState {
  const [state, setState] = useState<{ slug: string; value: StatsState }>({
    slug,
    value: { status: 'loading' },
  })

  useEffect(() => {
    let current = true
    loadStats(slug).then(
      (stats) => {
        if (!current) return
        setState({
          slug,
          value: stats ? { status: 'ready', stats } : { status: 'missing' },
        })
      },
      () => {
        if (current) setState({ slug, value: { status: 'missing' } })
      },
    )
    return () => {
      current = false
    }
  }, [slug])

  // another project was asked for: its history is still on the way
  return state.slug === slug ? state.value : { status: 'loading' }
}
