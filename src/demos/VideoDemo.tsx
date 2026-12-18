import { useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { strings } from '@/strings'
import { DemoUnavailable } from './DemoHost'
import type { DemoProps } from './types'
import { demoUrl } from './useDemoFile'
import styles from './VideoDemo.module.css'

/**
 * A short recording of a project that cannot run in a browser: muted and
 * on a loop, starting by itself unless motion is reduced.
 */
export default function VideoDemo({ slug, demo }: DemoProps<'video'>) {
  const text = strings.demo
  const reducedMotion = usePrefersReducedMotion()
  const src = demoUrl(slug, demo.src)
  const [failed, setFailed] = useState<string>()

  if (failed === src) return <DemoUnavailable reason={text.reasons.missing} />

  return (
    <video
      // a new video starts from its own beginning
      key={src}
      className={styles.video}
      src={src}
      poster={demo.poster && demoUrl(slug, demo.poster)}
      aria-label={`${text.videoLabel} ${slug}`}
      muted
      loop
      playsInline
      controls
      autoPlay={!reducedMotion}
      preload="metadata"
      onError={() => setFailed(src)}
    />
  )
}
