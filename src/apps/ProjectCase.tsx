import { lazy, Suspense, useEffect, useRef } from 'react'
import { createProjectAssets } from '@/content/assets'
import { findProject, projects } from '@/content/registry'
import { hasStats } from '@/content/stats'
import { openDemo } from '@/demos/openDemo'
import { openStats } from '@/stats/openStats'
import { strings } from '@/strings'
import { Button, ExternalButton } from '@/ui/Button'
import { Tag } from '@/ui/Tag'
import { useWindowStore } from '@/wm/windowStore'
import { neighbourSlug, openProject, showFullCase } from './openProject'
import styles from './ProjectCase.module.css'

// markdown is only needed once someone opens a full case
const CaseText = lazy(() => import('./CaseText'))

type ProjectCaseProps = {
  slug: string
  /** the card is the front window: ← and → flip through the projects */
  active?: boolean
  /** the full case: the card and the story from case.md, maximized */
  full?: boolean
}

/** The project card: cover, what it is, and the role, stack and year. */
export function ProjectCase({
  slug,
  active = false,
  full = false,
}: ProjectCaseProps) {
  const text = strings.project
  const openWindow = useWindowStore((state) => state.openWindow)
  const project = findProject(slug)
  const prev = neighbourSlug(slug, -1)
  const next = neighbourSlug(slug, 1)
  const cardRef = useRef<HTMLDivElement>(null)

  // in front, the card takes the keyboard from the window it was opened
  // from, so ↑ ↓ and Enter stop reaching the explorer behind it
  useEffect(() => {
    const card = cardRef.current
    if (active && card && !card.contains(document.activeElement)) {
      card.focus({ preventScroll: true })
    }
  }, [active])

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
      <div ref={cardRef} className={styles.card} tabIndex={-1}>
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
  const withStats = hasStats(slug)
  const withDemo = project.demo.type !== 'none'
  const { live, repo } = project.links
  const facts = [
    [text.facts.role, project.role],
    [text.facts.stack, project.stack.join(text.stackSeparator)],
    [text.facts.year, String(project.year)],
  ]

  return (
    <div
      ref={cardRef}
      className={full ? `${styles.card} ${styles.full}` : styles.card}
      tabIndex={-1}
    >
      <img
        className={styles.cover}
        src={assets.cover}
        alt={`${text.cover} ${project.title}`}
        width={1200}
        height={675}
      />
      <div>
        <div className={styles.heading}>
          <h3 className={styles.title}>{project.title}</h3>
          {project.status === 'in-progress' && <Tag>{text.inProgress}</Tag>}
        </div>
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
      {(assets.case || full || withStats || withDemo || live || repo) && (
        <div className={styles.actions}>
          {(assets.case || full) && (
            <Button variant="primary" onClick={() => showFullCase(slug, !full)}>
              {full ? text.backToCard : text.openFullCase}
            </Button>
          )}
          {withStats && (
            <Button onClick={() => openStats(slug)}>
              {strings.stats.open}
            </Button>
          )}
          {withDemo && (
            <Button onClick={() => openDemo(slug)}>{strings.demo.open}</Button>
          )}
          {live && <ExternalButton href={live}>{text.live}</ExternalButton>}
          {repo && <ExternalButton href={repo}>{text.repo}</ExternalButton>}
        </div>
      )}
      {full && assets.case && (
        <Suspense fallback={<p className={styles.dim}>{text.loadingCase}</p>}>
          <CaseText source={assets.case} />
        </Suspense>
      )}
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
