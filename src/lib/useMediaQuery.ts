import { useCallback, useSyncExternalStore } from 'react'

/** Whether a media query matches now, and again whenever that changes. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!window.matchMedia) return () => {}
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query],
  )
  const getSnapshot = () => window.matchMedia?.(query).matches ?? false
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

/** below a tablet's width windows turn into sheets over the whole screen */
export const NARROW = '(max-width: 767px)'

/** A phone: windows are sheets, nothing is dragged or resized. */
export function useNarrow(): boolean {
  return useMediaQuery(NARROW)
}
