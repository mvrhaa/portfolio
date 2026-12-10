/** how long the points take to move from one view to the next */
export const MORPH_MS = 1300
/** the share of that time one point is in flight; the rest is its delay */
const TRAVEL = 0.7
/** the share at the start and the end the old and new guides fade in */
const FADE = 0.35

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

/**
 * Where the points are at progress (0 to 1) of a morph: each one leaves a
 * little out of step with the rest, after its delay, and lands at its new
 * place before the end, so the picture rebuilds itself rather than jumps.
 * Writes into out and returns it, to make no garbage sixty times a second.
 */
export function morphPositions(
  from: Float32Array,
  to: Float32Array,
  delays: Float32Array,
  progress: number,
  out: Float32Array,
): Float32Array {
  for (let i = 0; i < delays.length; i++) {
    const start = delays[i] * (1 - TRAVEL)
    const local = Math.min(1, Math.max(0, (progress - start) / TRAVEL))
    const eased = easeInOutCubic(local)
    out[2 * i] = from[2 * i] + (to[2 * i] - from[2 * i]) * eased
    out[2 * i + 1] = from[2 * i + 1] + (to[2 * i + 1] - from[2 * i + 1]) * eased
  }
  return out
}

/** The old view's guides fade out first, the new ones fade in at the end. */
export function guideAlphas(progress: number): {
  leaving: number
  arriving: number
} {
  return {
    leaving: Math.max(0, 1 - progress / FADE),
    arriving: Math.min(1, Math.max(0, (progress - (1 - FADE)) / FADE)),
  }
}
