import styles from './AsciiArt.module.css'
import { maskRuns } from './maskRuns'

type AsciiArtProps = {
  lines: readonly string[]
  mask?: readonly string[]
  label?: string
  className?: string
}

export function AsciiArt({
  lines,
  mask = [],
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
