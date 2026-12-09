import { projects } from '@/content/registry'
import { strings } from '@/strings'
import styles from './Projects.module.css'

/** C:\PROJECTS: every project folder as a row, read from content/projects. */
export function Projects() {
  const text = strings.projects

  return (
    <table className={styles.table} aria-label={text.label}>
      <thead>
        <tr>
          <th scope="col">{text.columns.name}</th>
          <th scope="col">{text.columns.type}</th>
          <th scope="col">{text.columns.year}</th>
        </tr>
      </thead>
      <tbody>
        {projects.map((project) => (
          <tr key={project.slug}>
            <td>{project.slug}/</td>
            <td>{project.tags[0] ?? text.noType}</td>
            <td>{project.year}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
