import { useEffect, useState } from 'react'
import { galleryImages } from '@/content/assets'
import { strings } from '@/strings'
import { Button } from '@/ui/Button'
import { DemoUnavailable } from './DemoHost'
import { galleryPictures } from './gallery'
import type { DemoProps } from './types'
import styles from './GalleryDemo.module.css'

type GalleryDemoProps = DemoProps<'gallery'> & {
  /** the pictures by file name: tests pass their own */
  urls?: Record<string, string>
}

/**
 * Screenshots with captions, one at a time: for designs, research, data
 * and reports. ← → flip through them while the window is in front.
 */
export default function GalleryDemo({
  slug,
  demo,
  active,
  urls,
}: GalleryDemoProps) {
  const text = strings.demo
  const pictures = galleryPictures(demo.images, urls ?? galleryImages(slug))
  const [index, setIndex] = useState(0)
  const count = pictures.length
  const shown = Math.min(index, count - 1)

  useEffect(() => {
    if (!active || count < 2) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) return
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const step =
        event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
      if (!step) return
      event.preventDefault()
      setIndex((current) => (current + step + count) % count)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [active, count])

  if (count === 0) return <DemoUnavailable reason={text.reasons.missing} />

  const picture = pictures[shown]
  const flip = (step: number) =>
    setIndex((current) => (current + step + count) % count)

  return (
    <figure className={styles.gallery}>
      <div className={styles.stage}>
        <img
          className={styles.picture}
          src={picture.url}
          alt={picture.caption ?? `${text.screenshot} ${shown + 1}, ${slug}`}
        />
      </div>
      <figcaption className={styles.caption}>
        {picture.caption ?? `${text.screenshot} ${shown + 1}`}
      </figcaption>
      {count > 1 && (
        <nav className={styles.pager} aria-label={text.galleryPager}>
          <Button aria-label={text.prevPicture} onClick={() => flip(-1)}>
            {strings.project.prev}
          </Button>
          <span className={styles.dim} aria-live="polite">
            {shown + 1} / {count}
          </span>
          <Button aria-label={text.nextPicture} onClick={() => flip(1)}>
            {strings.project.next}
          </Button>
        </nav>
      )}
    </figure>
  )
}
