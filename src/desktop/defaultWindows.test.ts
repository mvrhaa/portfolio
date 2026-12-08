import { describe, expect, it } from 'vitest'
import { defaultWindows } from './defaultWindows'

describe('defaultWindows', () => {
  it('opens the five windows where they were placed on a 1680×969 screen', () => {
    expect(defaultWindows(1680, 969)).toEqual([
      { app: 'about.txt', layout: { x: 1238, y: 15, width: 429, height: 393 } },
      {
        app: 'achievements.txt',
        layout: { x: 809, y: 88, width: 429, height: 343 },
      },
      { app: 'projects', layout: { x: 27, y: 351, width: 748, height: 494 } },
      {
        app: 'terminal',
        layout: { x: 909, y: 431, width: 760, height: 480 },
        active: true,
      },
      { app: 'contact', layout: { x: 1277, y: 346, width: 377, height: 96 } },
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
