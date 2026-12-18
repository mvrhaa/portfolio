import { experience } from '@/content/texts'
import { strings } from '@/strings'
import { Tag } from '@/ui/Tag'
import styles from './Experience.module.css'

/** experience/: work and education as a timeline, newest first. */
export function Experience() {
  const text = strings.experience

  return (
    <ol className={styles.timeline} aria-label={text.label}>
      {experience.map((entry) => (
        <li
          key={`${entry.period} ${entry.title}`}
          className={styles.entry}
          data-kind={entry.kind}
        >
          <span className={styles.period}>{entry.period}</span>
          <span className={styles.mark} aria-hidden="true" />
          <div className={styles.body}>
            <div className={styles.heading}>
              <h3 className={styles.title}>{entry.title}</h3>
              <Tag>{text.kinds[entry.kind]}</Tag>
            </div>
            <p className={styles.place}>{entry.place}</p>
            {entry.summary && <p>{entry.summary}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
