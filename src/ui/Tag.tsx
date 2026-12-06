import type { ReactNode } from 'react'
import styles from './Tag.module.css'

type TagProps = {
  children: ReactNode
  tone?: 'default' | 'accent'
}

export function Tag({ children, tone = 'default' }: TagProps) {
  return <span className={`${styles.tag} ${styles[tone]}`}>{children}</span>
}
