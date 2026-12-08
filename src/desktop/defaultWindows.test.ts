import { describe, expect, it } from 'vitest'
import { defaultWindows } from './defaultWindows'

describe('defaultWindows', () => {
  it('opens the four windows where they were placed on a 1680×998 screen', () => {
    expect(defaultWindows(1680, 998)).toEqual([
      { app: 'about.txt', layout: { x: 1048, y: 24, width: 608, height: 228 } },
      { app: 'contact', layout: { x: 930, y: 252, width: 608, height: 198 } },
      { app: 'projects', layout: { x: 55, y: 416, width: 720, height: 480 } },
      { app: 'terminal', layout: { x: 863, y: 466, width: 760, height: 480 } },
    ])
  })

  it('keeps every window on a smaller screen, above the taskbar', () => {
    for (const [width, height] of [
      [1440, 900],
      [1024, 700],
      [800, 560],
    ]) {
      for (const { layout } of defaultWindows(width, height)) {
        expect(layout.x).toBeGreaterThanOrEqual(0)
        expect(layout.y).toBeGreaterThanOrEqual(0)
        expect(layout.x + layout.width).toBeLessThanOrEqual(width)
        expect(layout.y + layout.height).toBeLessThanOrEqual(height - 40)
      }
    }
  })
})
