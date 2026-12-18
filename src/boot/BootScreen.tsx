import { useCallback, useEffect, type CSSProperties } from 'react'
import { useMediaQuery } from '@/lib/useMediaQuery'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { strings } from '@/strings'
import { AsciiArt } from './AsciiArt'
import { BootAreas } from './BootAreas'
import { BootLog } from './BootLog'
import { bootLog } from './logEntries'
import { BootProgress } from './BootProgress'
import { EMBLEM_COLS, EMBLEM_LINES, EMBLEM_MASK, EMBLEM_ROWS } from './emblem'
import { bootProgress } from './sequence'
import { useBootSequence } from './useBootSequence'
import { wordmarkLines, wordmarkMask } from './wordmark'
import styles from './BootScreen.module.css'

// like neofetch: the logo is printed in one go, then the info lines follow
const LOGO_PAUSE_MS = 250
const LOG_STEP_MS = 350
const log = bootLog()
const steps = [LOGO_PAUSE_MS, ...log.map(() => LOG_STEP_MS)]
const BOOT_MS = steps.reduce((sum, ms) => sum + ms, 0)

const emblemSize = {
  '--cols': EMBLEM_COLS,
  '--rows': EMBLEM_ROWS,
} as CSSProperties

const COARSE_POINTER = '(pointer: coarse)'

const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab'])

type BootScreenProps = {
  onExit: () => void
}

export function BootScreen({ onExit }: BootScreenProps) {
  const reducedMotion = usePrefersReducedMotion()
  // a phone has no keys to press: a tap anywhere boots it
  const touch = useMediaQuery(COARSE_POINTER)
  const { state, dispatch } = useBootSequence(steps, reducedMotion)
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

  useEffect(() => {
    // user-select in the CSS hides the highlight; this also stops selections
    // that start outside the text or come from the keyboard (Cmd+A)
    function blockSelection(event: Event) {
      event.preventDefault()
    }

    document.getSelection()?.removeAllRanges()
    document.addEventListener('selectstart', blockSelection)
    return () => document.removeEventListener('selectstart', blockSelection)
  }, [])

  return (
    <main className={styles.screen} onClick={proceed}>
      <div className={styles.emblem} style={emblemSize}>
        <AsciiArt
          lines={EMBLEM_LINES}
          mask={EMBLEM_MASK}
          label={strings.boot.emblem}
          className={styles.art}
        />
        {/* reduced motion skips the first, stacked frame too */}
        <BootAreas
          phase={reducedMotion ? 'ready' : state.phase}
          durationMs={BOOT_MS}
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
        <BootLog entries={log} shown={logShown} />
        <button type="button" className={styles.prompt}>
          {touch ? strings.boot.tapToBoot : strings.boot.pressAnyKey}
          <span className={styles.cursor} aria-hidden="true" />
        </button>
      </div>
      <footer className={styles.footer}>
        <BootProgress value={bootProgress(state)} />
      </footer>
    </main>
  )
}
