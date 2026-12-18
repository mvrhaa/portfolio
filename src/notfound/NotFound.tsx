import { routePath } from '@/router/route'
import { strings } from '@/strings'
import styles from './NotFound.module.css'

type NotFoundProps = {
  /** the address that was asked for */
  path: string
}

/** 404: what DOS said for a command it did not know, and ways back. */
export function NotFound({ path }: NotFoundProps) {
  const text = strings.notFound

  return (
    <main className={styles.screen}>
      <div className={styles.console}>
        <p className={styles.dim}>
          C:\&gt; <span className={styles.typed}>{path}</span>
        </p>
        <h1 className={styles.error}>{text.title}</h1>
        <p className={styles.dim}>{text.explain}</p>
        <nav className={styles.links} aria-label={text.waysBack}>
          <a href={routePath({ name: 'desktop' })}>[{text.desktop}]</a>
          <a href={routePath({ name: 'list' })}>[{text.list}]</a>
        </nav>
      </div>
    </main>
  )
}
