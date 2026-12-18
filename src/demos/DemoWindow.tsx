import { findProject } from '@/content/registry'
import { strings } from '@/strings'
import { DemoHost } from './DemoHost'
import styles from './DemoHost.module.css'

type DemoWindowProps = {
  slug: string
  /** the front window: keys go to the demo */
  active?: boolean
}

/** The demo window: the demo of one project, run by its kind. */
export default function DemoWindow({ slug, active = false }: DemoWindowProps) {
  const project = findProject(slug)
  if (!project) {
    return (
      <p className={styles.dim}>
        {strings.project.notFound} {slug}
      </p>
    )
  }
  return <DemoHost slug={slug} demo={project.demo} active={active} />
}
