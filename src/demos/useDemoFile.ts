import { useEffect, useState } from 'react'

/** Where the files of a project's demo are served from. */
export function demoUrl(slug: string, file: string): string {
  return `/demos/${slug}/${file}`
}

export type DemoFileState = 'checking' | 'ready' | 'missing'

/**
 * Whether a demo file is on the server. An iframe shows whatever comes
 * back, a 404 page included, and says nothing about it, so the window asks
 * first and can say demo unavailable instead.
 */
export function useDemoFile(url: string): DemoFileState {
  const [checked, setChecked] = useState<{
    url: string
    state: DemoFileState
  }>()

  useEffect(() => {
    const controller = new AbortController()
    fetch(url, { method: 'HEAD', signal: controller.signal })
      .then((response) =>
        setChecked({ url, state: response.ok ? 'ready' : 'missing' }),
      )
      .catch(() => {
        if (!controller.signal.aborted) setChecked({ url, state: 'missing' })
      })
    return () => controller.abort()
  }, [url])

  return checked?.url === url ? checked.state : 'checking'
}
