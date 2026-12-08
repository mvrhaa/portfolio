import { AsciiArt } from '@/boot/AsciiArt'
import { strings } from '@/strings'
import { LOGO_LINES, LOGO_MASK } from './logo'
import { systemInfo, systemTitle } from './system'
import styles from './Neofetch.module.css'

const PALETTE = ['bg', 'surface', 'decor', 'dim', 'accent', 'fg'] as const

type NeofetchProps = {
  /** whoever whoami named, when it was piped in */
  user: string
  uptimeMs: number
}

export function Neofetch({ user, uptimeMs }: NeofetchProps) {
  const t = strings.terminal
  const title = systemTitle(user)
  const info = systemInfo(uptimeMs)

  return (
    <div className={styles.neofetch}>
      <AsciiArt
        lines={LOGO_LINES}
        mask={LOGO_MASK}
        label={t.logo}
        className={styles.logo}
      />
      <div className={styles.info}>
        <p className={styles.title}>{title}</p>
        <p aria-hidden="true">{'-'.repeat(title.length)}</p>
        <dl className={styles.list}>
          {info.map(([key, value]) => (
            <div key={key} className={styles.row}>
              <dt className={styles.key}>{key}:</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.palette} aria-hidden="true">
          {PALETTE.map((color) => (
            <span
              key={color}
              className={styles.swatch}
              style={{ background: `var(--${color})` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
