import type { Project } from '@/content/schema'
import { routePath } from '@/router/route'
import { strings } from '@/strings'
import styles from './ListPage.module.css'

type ProjectArticleProps = {
  project: Project
  /** the heading level: h3 in the list, h2 on a page of its own */
  level?: 2 | 3
}

/** A project as plain text: in /list, and in the static page of its card. */
export function ProjectArticle({ project, level = 3 }: ProjectArticleProps) {
  const Heading = level === 2 ? 'h2' : 'h3'
  const { live, repo } = project.links

  return (
    <article className={styles.project}>
      <Heading>
        <a href={routePath({ name: 'project', slug: project.slug })}>
          {project.title}
        </a>
      </Heading>
      <p className={styles.dim}>
        {[
          project.year,
          project.status === 'in-progress' && strings.list.inProgress,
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
      {(live || repo) && (
        <p className={styles.links}>
          {live && (
            <a href={live} rel="noopener noreferrer">
              {strings.project.live}
            </a>
          )}
          {repo && (
            <a href={repo} rel="noopener noreferrer">
              {strings.project.repo}
            </a>
          )}
        </p>
      )}
    </article>
  )
}
