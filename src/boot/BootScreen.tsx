import { useCallback, useEffect } from 'react'
import { CV_URL } from '@/apps/cv'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { routes } from '@/routes'
import { strings } from '@/strings'
import { Keycap } from '@/ui/Keycap'
import { AsciiArt } from './AsciiArt'
import { BootLog } from './BootLog'
import { BootProgress } from './BootProgress'
import { emblemLines, emblemRedRuns } from './emblem'
import { bootProgress } from './sequence'
import { useBootSequence } from './useBootSequence'
import { wordmarkLines, wordmarkRedRuns } from './wordmark'
import styles from './BootScreen.module.css'

const EMBLEM_REVEAL_MS = 1200
const LOG_STEP_MS = 350
const steps = [EMBLEM_REVEAL_MS, ...strings.boot.log.map(() => LOG_STEP_MS)]

const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'Tab'])

type BootScreenProps = {
  onExit: () => void
  onList: () => void
  onCv: () => void
}

export function BootScreen({ onExit, onList, onCv }: BootScreenProps) {
  const reducedMotion = usePrefersReducedMotion()
  const { state, dispatch } = useBootSequence(steps, reducedMotion)
  const revealing =
    !reducedMotion && (state.phase === 'idle' || state.phase === 'booting')
  const logShown = Math.max(0, state.step - 1)

  const proceed = useCallback(() => {
    dispatch({ type: state.phase === 'ready' ? 'exit' : 'finish' })
  }, [dispatch, state.phase])

  const skip = useCallback(() => dispatch({ type: 'exit' }), [dispatch])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (IGNORED_KEYS.has(event.key)) return

      const key = event.key.toLowerCase()
      if (key === 'escape') return skip()
      if (key === 'l') return onList()
      if (key === 'c') return onCv()

      const target = event.target
      if (target instanceof HTMLButtonElement) return
      if (target instanceof HTMLAnchorElement) return
      proceed()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [proceed, skip, onList, onCv])

  useEffect(() => {
    if (state.phase === 'exit') onExit()
  }, [state.phase, onExit])

  return (
    <main className={styles.screen} onClick={proceed}>
      <div className={styles.topbar}>
        <span>{strings.boot.version}</span>
        <span>
          {strings.boot.reducedMotion}:{' '}
          {reducedMotion ? strings.boot.on : strings.boot.auto}
        </span>
      </div>
      <div className={styles.emblem}>
        <AsciiArt
          lines={emblemLines}
          redRuns={emblemRedRuns}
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
              redRuns={wordmarkRedRuns}
              label={strings.boot.name}
              className={styles.wordmark}
            />
          </h1>
          <p className={styles.tagline}>{strings.boot.tagline}</p>
        </header>
        <BootLog entries={strings.boot.log} shown={logShown} />
        <div className={styles.actions}>
          <button type="button" className={styles.prompt}>
            {strings.boot.pressAnyKey}
            <span className={styles.cursor} aria-hidden="true" />
          </button>
          <nav
            className={styles.hints}
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className={styles.hint} onClick={skip}>
              <Keycap>Esc</Keycap>
              {strings.boot.skipIntro}
            </button>
            <a className={styles.hint} href={routes.list}>
              <Keycap>L</Keycap>
              {strings.boot.plainList}
            </a>
            <a className={styles.hint} href={CV_URL} download>
              <Keycap>C</Keycap>
              {strings.boot.downloadCv}
            </a>
          </nav>
        </div>
      </div>
      <footer className={styles.footer}>
        <BootProgress value={bootProgress(state)} />
      </footer>
    </main>
  )
}
