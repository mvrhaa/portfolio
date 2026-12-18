import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react'
import { strings } from '@/strings'
import styles from './DemoHost.module.css'
import { players } from './players'
import type { Demo, DemoType, Player, Players } from './types'

type DemoHostProps = {
  slug: string
  demo: Demo
  active?: boolean
  /** the players to choose from: tests pass their own */
  with?: Players
}

/**
 * Runs a project's demo with the player for its kind. A demo that is not
 * there, of a kind there is no player for, or that throws, leaves the
 * window saying so instead of blank.
 */
export function DemoHost({
  slug,
  demo,
  active = false,
  with: available = players,
}: DemoHostProps) {
  const text = strings.demo
  if (demo.type === 'none') {
    return <DemoUnavailable reason={text.reasons.none} />
  }

  const Player = available[demo.type] as Player<DemoType> | undefined
  if (!Player) return <DemoUnavailable reason={text.reasons.unknown} />

  return (
    // a new demo in the same window starts over, not in the error
    <DemoBoundary key={`${slug}:${demo.type}`}>
      <Suspense fallback={<p className={styles.dim}>{text.loading}</p>}>
        <div className={styles.host}>
          <Player slug={slug} demo={demo} active={active} />
        </div>
      </Suspense>
    </DemoBoundary>
  )
}

/** demo unavailable, and why. */
export function DemoUnavailable({ reason }: { reason: string }) {
  return (
    <div className={styles.unavailable} role="status">
      <p>{strings.demo.unavailable}</p>
      <p className={styles.dim}>{reason}</p>
    </div>
  )
}

type BoundaryState = { failed: boolean }

class DemoBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { failed: false }

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('demo failed', error, info.componentStack)
  }

  render() {
    if (this.state.failed) {
      return <DemoUnavailable reason={strings.demo.reasons.crashed} />
    }
    return this.props.children
  }
}
