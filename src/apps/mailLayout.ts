import { TASKBAR_HEIGHT } from '@/wm/geometry'
import { windowLayouts, type WindowLayout } from '@/wm/windowStore'

const GAP = 8

/**
 * Where the little gmail window opens: just under the contact window it
 * came from, or above it when there is no room under it.
 */
export function mailLayout(
  contact: WindowLayout,
  viewportWidth: number,
  viewportHeight: number,
): WindowLayout {
  const { width, height } = windowLayouts.gmail
  const x = Math.max(0, Math.min(contact.x + 40, viewportWidth - width))
  const below = contact.y + contact.height + GAP
  const fitsBelow = below + height <= viewportHeight - TASKBAR_HEIGHT
  const y = fitsBelow ? below : Math.max(0, contact.y - height - GAP)

  return { width, height, x, y }
}
