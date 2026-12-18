import { useFileState } from '@/lib/useFileState'
import { strings } from '@/strings'
import { DemoUnavailable } from './DemoHost'
import { demoUrl } from './demoUrl'
import type { DemoProps } from './types'
import styles from './IframeDemo.module.css'

/**
 * A static build of the project in public/demos/<slug>/, run in an iframe.
 * The sandbox lets its scripts run but gives it an origin of its own: it
 * cannot read this site's storage or cookies, or reach into the page.
 */
export default function IframeDemo({ slug, demo }: DemoProps<'iframe'>) {
  const text = strings.demo
  const src = demoUrl(slug, demo.src)
  const file = useFileState(src)

  if (file === 'checking') return <p className={styles.dim}>{text.loading}</p>
  if (file === 'missing')
    return <DemoUnavailable reason={text.reasons.missing} />

  return (
    <iframe
      className={styles.frame}
      src={src}
      title={`${text.frameTitle} ${slug}`}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      loading="lazy"
    />
  )
}
