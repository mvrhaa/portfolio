import { formatLogLine, type LogEntry } from './logLine'
import styles from './BootLog.module.css'

type BootLogProps = {
  entries: LogEntry[]
  shown: number
}

export function BootLog({ entries, shown }: BootLogProps) {
  return (
    <ul className={styles.log}>
      {entries.map((entry, index) => (
        <li
          key={entry.label}
          className={styles.line}
          data-shown={index < shown}
        >
          {formatLogLine(entry)}
        </li>
      ))}
    </ul>
  )
}
