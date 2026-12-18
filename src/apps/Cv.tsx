import { useFileState } from '@/lib/useFileState'
import { strings } from '@/strings'
import styles from './Cv.module.css'

/** public/cv.pdf, served from the root of the site */
export const CV_URL = '/cv.pdf'

/**
 * cv.pdf: the CV in the browser's own PDF viewer, with a download button
 * for phones and for whoever wants the file.
 */
export function Cv() {
  const text = strings.cv
  const file = useFileState(CV_URL, 'application/pdf')

  if (file === 'checking') return <p className={styles.dim}>{text.loading}</p>
  if (file === 'missing') {
    return (
      <div className={styles.missing} role="status">
        <p>{text.missing}</p>
        <p className={styles.dim}>{text.askInstead}</p>
      </div>
    )
  }

  return (
    <div className={styles.cv}>
      <div className={styles.actions}>
        <a
          className={styles.action}
          href={CV_URL}
          download={text.fileName}
          aria-label={text.downloadLabel}
        >
          [{text.download}]
        </a>
        <a
          className={styles.action}
          href={CV_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          [{text.newTab} ↗]
        </a>
      </div>
      <iframe
        className={styles.viewer}
        // the page fits the width, without the column of thumbnails
        src={`${CV_URL}#navpanes=0&view=FitH`}
        title={text.title}
      />
    </div>
  )
}
