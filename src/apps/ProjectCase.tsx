import { createProjectAssets } from '@/content/assets'
import { findProject } from '@/content/registry'
import { strings } from '@/strings'
import { Button } from '@/ui/Button'
import { useWindowStore } from '@/wm/windowStore'
import styles from './ProjectCase.module.css'

type ProjectCaseProps = {
  slug: string
}

/** The project card: cover, what it is, and the role, stack and year. */
export function ProjectCase({ slug }: ProjectCaseProps) {
  const text = strings.project
  const openWindow = useWindowStore((state) => state.openWindow)
  const project = findProject(slug)

  if (!project) {
    return (
      <div className={styles.card}>
        <p>
          <span className={styles.dim}>{text.notFound}</span> {slug}
        </p>
        <div>
          <Button onClick={() => openWindow('projects')}>
            {text.openExplorer}
          </Button>
        </div>
      </div>
    )
  }

  const assets = createProjectAssets(project)
  const facts = [
    [text.facts.role, project.role],
    [text.facts.stack, project.stack.join(text.stackSeparator)],
    [text.facts.year, String(project.year)],
  ]

  return (
    <div className={styles.card}>
      <img
        className={styles.cover}
        src={assets.cover}
        alt={`${text.cover} ${project.title}`}
        width={1200}
        height={675}
      />
      <div>
        <h3 className={styles.title}>{project.title}</h3>
        <p className={styles.summary}>{project.summary}</p>
      </div>
      <dl className={styles.facts}>
        {facts.map(([label, value]) => (
          <div key={label} className={styles.fact}>
            <dt className={styles.dim}>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
