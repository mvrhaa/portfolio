import type { CSSProperties } from 'react'
import styles from './AsciiArt.module.css'
import { maskRuns } from './maskRuns'

type AsciiArtProps = {
  lines: readonly string[]
  mask?: readonly string[]
  label?: string
  className?: string
  revealMs?: number
}

export function AsciiArt({
  lines,
  mask = [],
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
            : maskRuns(line, mask[row]).map((segment, index) =>
                segment.tone ? (
                  <span key={index} className={styles[segment.tone]}>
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
