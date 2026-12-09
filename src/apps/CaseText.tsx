import Markdown from 'react-markdown'
import styles from './CaseText.module.css'

type CaseTextProps = {
  /** the project's case.md */
  source: string
}

/**
 * The long story of a project, from its case.md. The card already shows the
 * title, so a # title on the first line is left out and the sections sit
 * under it. Raw HTML in the file is dropped, never rendered.
 */
export default function CaseText({ source }: CaseTextProps) {
  const body = source.replace(/^\s*#\s[^\n]*\n*/, '')

  return (
    <div className={styles.text}>
      <Markdown skipHtml components={{ h1: 'h4', h2: 'h4', h3: 'h5' }}>
        {body}
      </Markdown>
    </div>
  )
}
