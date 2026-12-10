import { useEffect, useState, type RefObject } from 'react'

export type Size = { width: number; height: number }

/**
 * The size of an element in CSS pixels, kept up to date as its window is
 * resized. A hidden element, like the body of a minimized window, is 0 × 0.
 */
export function useElementSize(ref: RefObject<HTMLElement | null>): Size {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const measure = () => {
      const width = Math.round(element.clientWidth)
      const height = Math.round(element.clientHeight)
      setSize((size) =>
        size.width === width && size.height === height
          ? size
          : { width, height },
      )
    }
    measure()

    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return size
}
