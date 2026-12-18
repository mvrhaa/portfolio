import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { strings } from '@/strings'
import { Button } from '@/ui/Button'
import { parseCast, screenAt, type Cast } from './cast'
import { DemoUnavailable } from './DemoHost'
import type { DemoProps } from './types'
import { demoUrl } from './useDemoFile'
import styles from './TerminalDemo.module.css'

type Loaded =
  | { url: string; status: 'ready'; cast: Cast }
  | { url: string; status: 'missing' | 'broken' }

/**
 * A recorded terminal session (asciinema .cast) played back in the window:
 * how a CLI, an API or a bot is used, without running it anywhere.
 */
export default function TerminalDemo({ slug, demo }: DemoProps<'terminal'>) {
  const text = strings.demo
  const url = demoUrl(slug, demo.src)
  const [loaded, setLoaded] = useState<Loaded>()

  useEffect(() => {
    const controller = new AbortController()
    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return setLoaded({ url, status: 'missing' })
        try {
          const cast = parseCast(await response.text())
          setLoaded({ url, status: 'ready', cast })
        } catch {
          setLoaded({ url, status: 'broken' })
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ url, status: 'missing' })
      })
    return () => controller.abort()
  }, [url])

  if (loaded?.url !== url) {
    return <p className={styles.dim}>{text.loading}</p>
  }
  if (loaded.status !== 'ready') {
    return <DemoUnavailable reason={text.reasons[loaded.status]} />
  }
  return <CastPlayer key={url} cast={loaded.cast} />
}

function CastPlayer({ cast }: { cast: Cast }) {
  const text = strings.demo
  const reducedMotion = usePrefersReducedMotion()
  // with reduced motion the whole session is there at once, nothing types
  const [time, setTime] = useState(reducedMotion ? cast.duration : 0)
  const [playing, setPlaying] = useState(!reducedMotion)
  const outputRef = useRef<HTMLPreElement>(null)
  const ended = time >= cast.duration

  useEffect(() => {
    if (!playing) return
    let frame = 0
    // carries on from wherever the playback was paused
    const startedAt = performance.now() - time * 1000
    const tick = (now: number) => {
      const next = Math.min(cast.duration, (now - startedAt) / 1000)
      setTime(next)
      if (next < cast.duration) frame = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // time is where to start from, not something to restart on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, cast])

  // the screen changes only when another event is reached, not every frame
  const shown = cast.events.findLastIndex((event) => event.time <= time)
  const lines = useMemo(
    () => screenAt(cast, cast.events[shown]?.time ?? -1).spans(),
    [cast, shown],
  )

  useLayoutEffect(() => {
    const output = outputRef.current
    if (output) output.scrollTop = output.scrollHeight
  }, [lines])

  function replay() {
    setTime(0)
    setPlaying(true)
  }

  return (
    <div className={styles.player}>
      <pre
        ref={outputRef}
        className={styles.output}
        aria-label={text.castLabel}
        tabIndex={0}
      >
        {lines.map((line, row) => (
          <div key={row} className={styles.line}>
            {line.map((span, index) => (
              <span key={index} className={span.style && styles[span.style]}>
                {span.text}
              </span>
            ))}
          </div>
        ))}
      </pre>
      <div className={styles.controls}>
        {ended ? (
          <Button onClick={replay}>{text.replay}</Button>
        ) : (
          <Button onClick={() => setPlaying(!playing)}>
            {playing ? text.pause : text.play}
          </Button>
        )}
        <span className={styles.dim}>
          {clock(time)} / {clock(cast.duration)}
        </span>
      </div>
    </div>
  )
}

/** 0:07 */
function clock(seconds: number) {
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}
