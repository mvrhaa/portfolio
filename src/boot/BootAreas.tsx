import type { CSSProperties } from 'react'
import { strings } from '@/strings'
import type { BootPhase } from './sequence'
import styles from './BootAreas.module.css'

type BootAreasProps = {
  phase: BootPhase
  /** the whole boot, so the glyphs settle and the names are typed before it ends */
  durationMs: number
}

export function BootAreas({ phase, durationMs }: BootAreasProps) {
  return (
    <ul
      className={styles.areas}
      aria-label={strings.boot.areasLabel}
      data-phase={phase}
      style={{ '--boot-ms': `${durationMs}ms` } as CSSProperties}
    >
      {strings.boot.areas.map(({ glyph, label }, index) => (
        <li
          key={label}
          className={styles.area}
          style={{ '--i': index, '--len': label.length } as CSSProperties}
        >
          <span className={styles.glyph} aria-hidden="true">
            {glyph}
          </span>
          <span className={styles.label}>{label}</span>
        </li>
      ))}
    </ul>
  )
}
