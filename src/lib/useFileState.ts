import { useEffect, useState } from 'react'

export type FileState = 'checking' | 'ready' | 'missing'

/**
 * Whether a file is on the server. An iframe shows whatever comes back, a
 * 404 page included, and says nothing about it, so a window asks first and
 * can say the file is not there instead.
 * With a type, only a file of that media type counts.
 */
export function useFileState(url: string, type?: string): FileState {
  const [checked, setChecked] = useState<{ url: string; state: FileState }>()

  useEffect(() => {
    const controller = new AbortController()
    fetch(url, { method: 'HEAD', signal: controller.signal })
      .then((response) => {
        // a site that sends index.html for every unknown address answers 200
        // for a missing file too: the type tells the file from that page
        const found =
          response.ok &&
          (!type || (response.headers.get('content-type') ?? '').includes(type))
        setChecked({ url, state: found ? 'ready' : 'missing' })
      })
      .catch(() => {
        if (!controller.signal.aborted) setChecked({ url, state: 'missing' })
      })
    return () => controller.abort()
  }, [url, type])

  return checked?.url === url ? checked.state : 'checking'
}
