import { useCallback, useEffect, type CSSProperties } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { strings } from '@/strings'
import { AsciiArt } from './AsciiArt'
import { BootLog } from './BootLog'
import { BootProgress } from './BootProgress'
import { EMBLEM_COLS, EMBLEM_LINES, EMBLEM_MASK, EMBLEM_ROWS } from './emblem'
import { bootProgress } from './sequence'
import { useBootSequence } from './useBootSequence'
import { wordmarkLines, wordmarkMask } from './wordmark'
import styles from './BootScreen.module.css'

const EMBLEM_REVEAL_MS = 1200
const LOG_STEP_MS = 350
const steps = [EMBLEM_REVEAL_MS, ...strings.boot.log.map(() => LOG_STEP_MS)]

const emblemSize = {
  '--cols': EMBLEM_COLS,
  '--rows': EMBLEM_ROWS,
} as CSSProperties

const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab'])

type BootScreenProps = {
  onExit: () => void
}

export function BootScreen({ onExit }: BootScreenProps) {
  const reducedMotion = usePrefersReducedMotion()
  const { state, dispatch } = useBootSequence(steps, reducedMotion)
  const revealing =
    !reducedMotion && (state.phase === 'idle' || state.phase === 'booting')
  const logShown = Math.max(0, state.step - 1)

  const proceed = useCallback(() => {
    dispatch({ type: state.phase === 'ready' ? 'exit' : 'finish' })
  }, [dispatch, state.phase])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (IGNORED_KEYS.has(event.key)) return
      if (event.target instanceof HTMLButtonElement) return
      proceed()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [proceed])

  useEffect(() => {
    if (state.phase === 'exit') onExit()
  }, [state.phase, onExit])

  return (
    <main className={styles.screen} onClick={proceed}>
      <div className={styles.emblem} style={emblemSize}>
        <AsciiArt
          lines={EMBLEM_LINES}
          mask={EMBLEM_MASK}
          label="Three sharks circling"
          className={styles.art}
          revealMs={revealing ? EMBLEM_REVEAL_MS : undefined}
        />
      </div>
      <div className={styles.text}>
        <header className={styles.head}>
          <h1>
            <AsciiArt
              lines={wordmarkLines}
              mask={wordmarkMask}
              label={strings.boot.name}
              className={styles.wordmark}
            />
          </h1>
          <p className={styles.tagline}>{strings.boot.tagline}</p>
        </header>
        <BootLog entries={strings.boot.log} shown={logShown} />
        <button type="button" className={styles.prompt}>
          {strings.boot.pressAnyKey}
          <span className={styles.cursor} aria-hidden="true" />
        </button>
      </div>
      <footer className={styles.footer}>
        <BootProgress value={bootProgress(state)} />
      </footer>
    </main>
  )
}
