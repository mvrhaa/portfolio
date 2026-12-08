import { strings } from '@/strings'
import styles from './Achievements.module.css'

export function Achievements() {
  const achievements = strings.achievements

  return (
    <ul className={styles.list} aria-label={achievements.label}>
      {achievements.items.map((item) => (
        <li key={item.title} className={styles.item}>
          <p className={styles.title}>
            {item.title}
            {item.inProgress && (
              <span className={styles.progress}>
                {' '}
                {achievements.inProgress}
              </span>
            )}
          </p>
          {item.detail && (
            <p className={styles.detail}>
              {item.detail}
              {item.href && (
                <>
                  {' · '}
                  <a
                    className={styles.link}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {achievements.verify}
                  </a>
                </>
              )}
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
