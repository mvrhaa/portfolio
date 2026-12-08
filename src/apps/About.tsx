import { strings } from '@/strings'
import styles from './About.module.css'

export function About() {
  const about = strings.about

  return (
    <div className={styles.about}>
      <p className={styles.name}>{about.name}</p>
      <p className={styles.role}>{about.role}</p>
      <p className={styles.bio}>{about.bio}</p>
      <p>
        {strings.contact.email} · {about.handle}
      </p>
    </div>
  )
}
