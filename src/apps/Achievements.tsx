import { strings } from '@/strings'
import styles from './Achievements.module.css'

export function Achievements() {
  const achievements = strings.achievements

  return (
    <ul className={styles.list} aria-label={achievements.label}>
      {achievements.items.map((item) => (
        <li key={item.title} className={styles.item}>
          <span className={styles.title}>{item.title}</span>
          {item.inProgress && (
            <>
              {' '}
              <span className={`${styles.dim} ${styles.whole}`}>
                {achievements.inProgress}
              </span>
            </>
          )}
          {item.href && (
            <>
              <span className={styles.dim}>{' · '}</span>
              <a
                className={`${styles.link} ${styles.whole}`}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {achievements.view}
              </a>
            </>
          )}
        </li>
      ))}
    </ul>
  )
}
