import { strings } from '@/strings'
import { AsciiArt } from './AsciiArt'
import { emblemLines, emblemRedRuns } from './emblem'
import { wordmarkLines, wordmarkRedRuns } from './wordmark'
import styles from './BootScreen.module.css'

export function BootScreen() {
  return (
    <main className={styles.screen}>
      <div className={styles.emblem}>
        <AsciiArt
          lines={emblemLines}
          redRuns={emblemRedRuns}
          label="Three sharks circling"
          className={styles.art}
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
      </div>
    </main>
  )
}
