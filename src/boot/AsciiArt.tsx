import styles from './AsciiArt.module.css'
import { splitLine, type RedRun } from './splitLine'

type AsciiArtProps = {
  lines: string[]
  redRuns?: RedRun[]
  label?: string
  className?: string
}

export function AsciiArt({
  lines,
  redRuns = [],
  label,
  className,
}: AsciiArtProps) {
  const classes = [styles.art, className].filter(Boolean).join(' ')
  const a11y = label
    ? { role: 'img', 'aria-label': label }
    : { 'aria-hidden': true }

  return (
    <pre className={classes} {...a11y}>
      {lines.map((line, row) => (
        <span key={row} className={styles.line}>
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
