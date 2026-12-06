import type { CSSProperties } from 'react'
import styles from './AsciiArt.module.css'
import { splitLine, type RedRun } from './splitLine'

type AsciiArtProps = {
  lines: string[]
  redRuns?: RedRun[]
  label?: string
  className?: string
  revealMs?: number
}

export function AsciiArt({
  lines,
  redRuns = [],
  label,
  className,
  revealMs,
}: AsciiArtProps) {
  const classes = [styles.art, revealMs && styles.reveal, className]
    .filter(Boolean)
    .join(' ')
  const revealStyle = revealMs
    ? ({ '--reveal-step': `${revealMs / lines.length}ms` } as CSSProperties)
    : undefined
  const a11y = label
    ? { role: 'img', 'aria-label': label }
    : { 'aria-hidden': true }

  return (
    <pre className={classes} style={revealStyle} {...a11y}>
      {lines.map((line, row) => (
        <span
          key={row}
          className={styles.line}
          style={{ '--row': row } as CSSProperties}
        >
          {line === ''
            ? ' '
            : splitLine(
                line,
                redRuns.filter((run) => run[0] === row),
              ).map((segment, index) =>
                segment.red ? (
                  <span key={index} className={styles.red}>
                    {segment.text}
                  </span>
                ) : (
                  segment.text
                ),
              )}
        </span>
      ))}
    </pre>
  )
}
