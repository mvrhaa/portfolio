import type { Points } from './points'
import type { Guide } from './views/types'

/** The colours and type of the drawing, read from the site's tokens. */
export type Palette = {
  /** behind labels, so they read over the points */
  background: string
  added: string
  removed: string
  /** rings, axes and outlines */
  guide: string
  /** labels on the picture */
  label: string
  font: string
}

/** Reads the palette from the CSS custom properties around an element. */
export function readPalette(element: Element): Palette {
  const style = getComputedStyle(element)
  const token = (name: string, fallback: string) =>
    style.getPropertyValue(name).trim() || fallback
  return {
    background: token('--bg', '#0a0a0a'),
    added: token('--fg', '#ece9e2'),
    removed: token('--accent', '#c8362c'),
    guide: token('--decor', '#5a5a5a'),
    label: token('--dim', '#8a8780'),
    font: style.fontFamily || 'monospace',
  }
}

/** the side of a point in CSS pixels */
export const POINT_SIZE = 1.6

/**
 * Sizes the canvas for the screen it is on: as many device pixels as the
 * box has CSS pixels times the pixel ratio, so the points stay sharp on a
 * retina screen. Returns the context to draw with, in CSS pixels, or null
 * when there is nothing to draw on: a minimized window has no size.
 */
export function prepareCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  pixelRatio: number,
): CanvasRenderingContext2D | null {
  if (width <= 0 || height <= 0) return null

  const ratio = Math.max(1, pixelRatio || 1)
  const deviceWidth = Math.round(width * ratio)
  const deviceHeight = Math.round(height * ratio)
  if (canvas.width !== deviceWidth) canvas.width = deviceWidth
  if (canvas.height !== deviceHeight) canvas.height = deviceHeight

  const context = canvas.getContext('2d')
  if (!context) return null
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, width, height)
  return context
}

/**
 * Draws every point as a small square at its x, y in positions: the added
 * lines in one colour, then the removed ones over them in the other. Two
 * passes keep the fill colour from changing thousands of times a frame.
 */
export function drawPoints(
  context: CanvasRenderingContext2D,
  points: Pick<Points, 'count' | 'removed'>,
  positions: Float32Array,
  palette: Palette,
) {
  const half = POINT_SIZE / 2
  for (const pass of [0, 1]) {
    context.fillStyle = pass === 0 ? palette.added : palette.removed
    for (let i = 0; i < points.count; i++) {
      if (points.removed[i] !== pass) continue
      context.fillRect(
        positions[2 * i] - half,
        positions[2 * i + 1] - half,
        POINT_SIZE,
        POINT_SIZE,
      )
    }
  }
}

/**
 * Where the points wait before a view is drawn: a plain grid in the order
 * of the commits, filling the middle of the box.
 */
export function fieldLayout(
  points: Pick<Points, 'count'>,
  width: number,
  height: number,
): Float32Array {
  const positions = new Float32Array(points.count * 2)
  const columns = Math.max(
    1,
    Math.ceil(Math.sqrt((points.count * width) / Math.max(1, height))),
  )
  const rows = Math.max(1, Math.ceil(points.count / columns))
  const step = Math.min(width / (columns + 1), height / (rows + 1))
  const left = (width - (columns - 1) * step) / 2
  const top = (height - (rows - 1) * step) / 2

  for (let i = 0; i < points.count; i++) {
    positions[2 * i] = left + (i % columns) * step
    positions[2 * i + 1] = top + Math.floor(i / columns) * step
  }
  return positions
}

/** labels on the picture, in CSS pixels */
export const LABEL_SIZE = 10

/**
 * Draws the rings, axes and outlines of a view, under the points.
 * alpha fades them while the points move from one view to another.
 */
export function drawGuides(
  context: CanvasRenderingContext2D,
  guides: readonly Guide[],
  palette: Palette,
  alpha = 1,
) {
  if (alpha <= 0) return
  context.save()
  context.strokeStyle = palette.guide

  for (const guide of guides) {
    if (guide.kind === 'text') continue

    const faint = guide.kind === 'line' && guide.faint
    context.globalAlpha = alpha * (faint ? 0.5 : 1)
    context.lineWidth = faint ? 0.6 : 1
    context.setLineDash(guide.dashed ? [2, 3] : [])
    context.beginPath()
    if (guide.kind === 'circle') {
      context.arc(guide.x, guide.y, guide.r, 0, Math.PI * 2)
    } else {
      context.moveTo(guide.path[0], guide.path[1])
      for (let i = 2; i < guide.path.length; i += 2) {
        context.lineTo(guide.path[i], guide.path[i + 1])
      }
    }
    context.stroke()
  }

  context.restore()
}

/**
 * Draws the labels of a view over the points, each on a patch of the
 * background so it reads wherever it lands.
 */
export function drawLabels(
  context: CanvasRenderingContext2D,
  guides: readonly Guide[],
  palette: Palette,
  alpha = 1,
) {
  if (alpha <= 0) return
  context.save()
  context.font = `${LABEL_SIZE}px ${palette.font}`

  for (const guide of guides) {
    if (guide.kind !== 'text') continue

    context.textAlign = guide.align ?? 'left'
    context.textBaseline = guide.baseline ?? 'alphabetic'
    const metrics = context.measureText(guide.text)
    const left = guide.x - metrics.actualBoundingBoxLeft - 2
    const top = guide.y - metrics.actualBoundingBoxAscent - 1
    context.globalAlpha = alpha * 0.9
    context.fillStyle = palette.background
    context.fillRect(
      left,
      top,
      metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight + 4,
      metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent + 2,
    )
    context.globalAlpha = alpha
    context.fillStyle = guide.strong ? palette.added : palette.label
    context.fillText(guide.text, guide.x, guide.y)
  }

  context.restore()
}
