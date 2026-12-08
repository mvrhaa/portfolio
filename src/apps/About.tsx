import { strings } from '@/strings'
import styles from './About.module.css'

export function About() {
  const about = strings.about

  return (
    <div className={styles.about}>
      <div>
        <p className={styles.name}>{about.name}</p>
        <p className={styles.role}>{about.role}</p>
      </div>
      {about.bio.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <section className={styles.section} aria-label={about.skillsTitle}>
        <h3 className={styles.heading}>{about.skillsTitle}</h3>
        <dl className={styles.skills}>
          {about.skills.map(([area, tools]) => (
            <div key={area} className={styles.skill}>
              <dt className={styles.area}>{area}:</dt>
              <dd>{tools}</dd>
            </div>
          ))}
        </dl>
      </section>
      <p className={styles.speaks}>{about.speaks}</p>
    </div>
  )
}
