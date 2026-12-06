import { AsciiArt } from './AsciiArt'
import { emblemLines, emblemRedRuns } from './emblem'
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
      <div className={styles.text} />
    </main>
  )
}
