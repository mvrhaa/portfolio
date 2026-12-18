import { projects } from '@/content/registry'
import { about, experience, now } from '@/content/texts'
import { routePath } from '@/router/route'
import { strings } from '@/strings'
import styles from './ListPage.module.css'

/**
 * /list: everything on the site as one plain page, for a recruiter in a
 * hurry, a phone, a search engine or a screen reader. Plain HTML that
 * reads the same without JavaScript.
 */
export function ListPage() {
  const text = strings.list
  const { rows } = strings.now
  const { contact, achievements } = strings

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.name}>{about.name}</h1>
        <p className={styles.dim}>{about.role}</p>
        <nav className={styles.nav} aria-label={text.navLabel}>
          <a href="/">{text.desktop}</a>
          <a href="#projects">{text.projects}</a>
          <a href="#experience">{text.experience}</a>
          <a href="#contact">{text.contact}</a>
          <a href="/cv.pdf">{text.cv}</a>
        </nav>
      </header>

      <main className={styles.main}>
        <section aria-labelledby="about">
          <h2 id="about">{text.about}</h2>
          {about.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className={styles.dim}>{about.speaks}</p>
        </section>

        <section aria-labelledby="now">
          <h2 id="now">{text.now}</h2>
          <dl className={styles.facts}>
            <dt>{rows.studying}</dt>
            <dd>{now.studying}</dd>
            <dt>{rows.workingOn}</dt>
            <dd>{now.workingOn}</dd>
            <dt>{rows.learning}</dt>
            <dd>{now.learning.join(', ')}</dd>
            <dt>{rows.lookingFor}</dt>
            <dd>{now.lookingFor}</dd>
          </dl>
        </section>

        <section aria-labelledby="projects">
          <h2 id="projects">{text.projects}</h2>
          <ol className={styles.projects}>
            {projects.map((project) => (
              <li key={project.slug}>
                <article className={styles.project}>
                  <h3>
                    <a
                      href={routePath({ name: 'project', slug: project.slug })}
                    >
                      {project.title}
                    </a>
                  </h3>
                  <p className={styles.dim}>
                    {[
                      project.year,
                      project.status === 'in-progress' && text.inProgress,
                      ...project.tags,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <p>{project.summary}</p>
                  <dl className={styles.facts}>
                    <dt>{strings.project.facts.role}</dt>
                    <dd>{project.role}</dd>
                    <dt>{strings.project.facts.stack}</dt>
                    <dd>{project.stack.join(', ')}</dd>
                  </dl>
                  {(project.links.live || project.links.repo) && (
                    <p className={styles.links}>
                      {project.links.live && (
                        <a href={project.links.live} rel="noopener noreferrer">
                          {strings.project.live}
                        </a>
                      )}
                      {project.links.repo && (
                        <a href={project.links.repo} rel="noopener noreferrer">
                          {strings.project.repo}
                        </a>
                      )}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="experience">
          <h2 id="experience">{text.experience}</h2>
          <ol className={styles.experience}>
            {experience.map((entry) => (
              <li key={`${entry.period} ${entry.title}`}>
                <h3>
                  {entry.title}, {entry.place}
                </h3>
                <p className={styles.dim}>{entry.period}</p>
                {entry.summary && <p>{entry.summary}</p>}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="achievements">
          <h2 id="achievements">{text.achievements}</h2>
          <ul className={styles.achievements}>
            {achievements.items.map((item) => (
              <li key={item.title}>
                {item.title}
                {item.href && (
                  <>
                    {' · '}
                    <a href={item.href} rel="noopener noreferrer">
                      {achievements.view}
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="contact">
          <h2 id="contact">{text.contact}</h2>
          <ul className={styles.contact}>
            <li>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
            {contact.links.map((link) => (
              <li key={link.label}>
                <a href={link.href} rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={styles.footer}>
        <a href="/">{text.backToDesktop}</a>
      </footer>
    </div>
  )
}
