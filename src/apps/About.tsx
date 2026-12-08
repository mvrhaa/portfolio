import { about } from '@/content/texts'
import styles from './About.module.css'

export function About() {
  return (
    <div className={styles.about}>
      <div>
        <p className={styles.name}>{about.name}</p>
        <p className={styles.role}>{about.role}</p>
      </div>
      {about.bio.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p className={styles.speaks}>{about.speaks}</p>
    </div>
  )
}
