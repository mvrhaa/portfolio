import { strings } from '@/strings'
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

export function BootScreen() {
  const { state } = useBootSequence(steps)
  const revealing = state.phase === 'idle' || state.phase === 'booting'
  const logShown = Math.max(0, state.step - 1)

  return (
    <main className={styles.screen}>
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
      </div>
      <footer className={styles.footer}>
        <BootProgress value={bootProgress(state)} />
      </footer>
    </main>
  )
}
