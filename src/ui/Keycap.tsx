import type { ReactNode } from 'react'
import styles from './Keycap.module.css'

type KeycapProps = {
  children: ReactNode
}

export function Keycap({ children }: KeycapProps) {
  return <kbd className={styles.keycap}>{children}</kbd>
}
