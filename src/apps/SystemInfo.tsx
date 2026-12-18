import type { ReactNode } from 'react'
import { build, shortCommit } from '@/build'
import { strings } from '@/strings'
import styles from './SystemInfo.module.css'

/**
 * system.info: how this copy of the site was built and what checks it
 * passed, for whoever wants to know without opening GitHub.
 */
export function SystemInfo() {
  const t = strings.systemInfo
  const { rows } = t
  const budgets = Object.entries(build.budgets)
    .map(([category, score]) => `${category.replace(/-/g, ' ')} ${score}`)
    .join(' · ')

  const facts: [string, ReactNode][] = [
    [rows.build, `${shortCommit} · ${build.builtAt}`],
    [rows.hosting, t.hosting],
    [
      rows.image,
      <>
        {t.imageName}:{shortCommit === 'dev' ? 'main' : `sha-${shortCommit}`}
        <br />
        <span className={styles.dim}>{t.imageNote}</span>
      </>,
    ],
    [rows.checks, t.checks],
    [
      rows.lighthouse,
      <>
        {budgets}
        <br />
        <span className={styles.dim}>{t.lighthouseNote}</span>
      </>,
    ],
    [
      rows.scans,
      <span className={styles.links}>
        {t.scans.map((scan) => (
          <a
            key={scan.href}
            href={scan.href}
            target="_blank"
            rel="noreferrer noopener"
          >
            {scan.label}
          </a>
        ))}
      </span>,
    ],
  ]

  return (
    <dl className={styles.info} aria-label={t.label}>
      {facts.map(([name, value]) => (
        <div key={name} className={styles.row}>
          <dt className={styles.dim}>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
