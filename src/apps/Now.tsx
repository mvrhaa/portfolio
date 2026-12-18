import { now } from '@/content/texts'
import { strings } from '@/strings'
import styles from './Now.module.css'

/** now.json: what is going on right now, a row for each. */
export function Now() {
  const { rows, label } = strings.now
  const facts = (
    [
      [rows.studying, now.studying],
      [rows.workingOn, now.workingOn],
      [rows.learning, now.learning.join(' · ')],
      [rows.lookingFor, now.lookingFor],
    ] as const
  ).filter((fact): fact is readonly [string, string] => Boolean(fact[1]))

  return (
    <dl className={styles.now} aria-label={label}>
      {facts.map(([name, value]) => (
        <div key={name} className={styles.row}>
          <dt className={styles.dim}>{name}</dt>
          <dd className={name === rows.lookingFor ? styles.accent : undefined}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
