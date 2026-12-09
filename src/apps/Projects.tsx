import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { projects } from '@/content/registry'
import { strings } from '@/strings'
import type { WindowLayout } from '@/wm/windowStore'
import { openProject } from './openProject'
import styles from './Projects.module.css'

type ProjectsProps = {
  /** the explorer window, so a project card opens next to it */
  frame?: WindowLayout
  /** the explorer is the front window: arrows go to it */
  active?: boolean
}

/** C:\PROJECTS: every project folder as a row, read from content/projects. */
export function Projects({ frame, active = false }: ProjectsProps) {
  const text = strings.projects
  const [selected, setSelected] = useState(0)
  const tableRef = useRef<HTMLTableElement>(null)
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([])
  const rowId = useId()

  useEffect(() => {
    const table = tableRef.current
    if (active && table && !table.contains(document.activeElement)) {
      table.focus({ preventScroll: true })
    }
  }, [active])

  function select(index: number) {
    setSelected(index)
    rowRefs.current[index]?.scrollIntoView?.({ block: 'nearest' })
  }

  function open(index: number) {
    const project = projects[index]
    if (project) openProject(project.slug, frame)
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLTableElement>) {
    const last = projects.length - 1
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, selected + 1),
      ArrowUp: Math.max(0, selected - 1),
      Home: 0,
      End: last,
    }

    if (event.key === 'Enter') open(selected)
    else if (event.key in moves) select(moves[event.key])
    else return
    event.preventDefault()
  }

  return (
    <div className={styles.explorer}>
      <table
        ref={tableRef}
        className={styles.table}
        role="grid"
        aria-label={text.label}
        aria-activedescendant={`${rowId}-${selected}`}
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <thead>
          <tr>
            <th scope="col">{text.columns.name}</th>
            <th scope="col">{text.columns.type}</th>
            <th scope="col">{text.columns.year}</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project, index) => (
            <tr
              key={project.slug}
              id={`${rowId}-${index}`}
              ref={(row) => {
                rowRefs.current[index] = row
              }}
              className={styles.row}
              data-status={project.status}
              aria-selected={index === selected}
              onClick={() => select(index)}
              onDoubleClick={() => open(index)}
            >
              <td>{project.slug}/</td>
              {project.status === 'in-progress' ? (
                <>
                  <td>{text.inProgress}</td>
                  <td>{text.noYear}</td>
                </>
              ) : (
                <>
                  <td>{project.tags[0] ?? text.noType}</td>
                  <td>{project.year}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.hint}>{text.hint}</p>
    </div>
  )
}
