import { describe, expect, it } from 'vitest'
import { defaultWindows } from './defaultWindows'

describe('defaultWindows', () => {
  it('puts about.txt in the top right corner and the terminal under it', () => {
    const [about, terminal] = defaultWindows(1440, 900)

    expect(about).toEqual({
      app: 'about.txt',
      layout: { x: 976, y: 24, width: 440, height: 300 },
    })
    expect(terminal).toEqual({
      app: 'terminal',
      layout: { x: 656, y: 348, width: 760, height: 480 },
    })
  })

  it('keeps every window inside a small screen, above the taskbar', () => {
    for (const [width, height] of [
      [1024, 700],
      [800, 560],
    ]) {
      for (const { layout } of defaultWindows(width, height)) {
        expect(layout.x).toBeGreaterThanOrEqual(0)
        expect(layout.x + layout.width).toBeLessThanOrEqual(width)
        expect(layout.y + layout.height).toBeLessThanOrEqual(height - 40)
      }
    }
  })
})
