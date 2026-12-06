import type { CSSProperties } from 'react'
import { strings } from '@/strings'
import styles from './BootProgress.module.css'

type BootProgressProps = {
  value: number
}

export function BootProgress({ value }: BootProgressProps) {
  const percent = Math.round(value * 100)
  const status =
    percent < 100 ? `${strings.boot.booting} ${percent}%` : strings.boot.ready

  return (
    <div className={styles.progress}>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={strings.boot.progressLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className={styles.fill}
          style={{ '--progress': value } as CSSProperties}
        />
      </div>
      <p className={styles.caption}>
        {status} · {strings.boot.playsOnce}
      </p>
    </div>
  )
}
