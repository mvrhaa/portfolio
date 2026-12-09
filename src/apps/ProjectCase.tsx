import { useEffect } from 'react'
import { createProjectAssets } from '@/content/assets'
import { findProject, projects } from '@/content/registry'
import { strings } from '@/strings'
import { Button } from '@/ui/Button'
import { useWindowStore } from '@/wm/windowStore'
import { neighbourSlug, openProject } from './openProject'
import styles from './ProjectCase.module.css'

type ProjectCaseProps = {
  slug: string
  /** the card is the front window: ← and → flip through the projects */
  active?: boolean
}

/** The project card: cover, what it is, and the role, stack and year. */
export function ProjectCase({ slug, active = false }: ProjectCaseProps) {
  const text = strings.project
  const openWindow = useWindowStore((state) => state.openWindow)
  const project = findProject(slug)
  const prev = neighbourSlug(slug, -1)
  const next = neighbourSlug(slug, 1)

  useEffect(() => {
    if (!active || !prev || !next) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || isTyping(event.target)) return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'ArrowLeft' && prev) openProject(prev)
      else if (event.key === 'ArrowRight' && next) openProject(next)
      else return
      event.preventDefault()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [active, prev, next])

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
      {prev && next && projects.length > 1 && (
        <nav className={styles.pager} aria-label={text.pager}>
          <Button aria-label={text.prevLabel} onClick={() => openProject(prev)}>
            {text.prev}
          </Button>
          <span className={styles.dim}>
            {projects.indexOf(project) + 1} / {projects.length}
          </span>
          <Button aria-label={text.nextLabel} onClick={() => openProject(next)}>
            {text.next}
          </Button>
        </nav>
      )}
    </div>
  )
}

/** Arrows typed into a field move the caret there, not the card. */
function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}
