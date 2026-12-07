import styles from './Desktop.module.css'

export function Desktop() {
  return (
    <main className={styles.desktop} aria-label="desktop">
      <div className={styles.workspace} />
    </main>
  )
}
