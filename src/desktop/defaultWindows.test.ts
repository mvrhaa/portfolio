import { describe, expect, it } from 'vitest'
import { defaultWindows } from './defaultWindows'

describe('defaultWindows', () => {
  it('puts about.txt on the right and the terminal next to the icons', () => {
    const [about, terminal] = defaultWindows(1440, 900)

    expect(about.app).toBe('about.txt')
    expect(about.layout.x + about.layout.width).toBe(1440 - 24)
    expect(terminal).toEqual({
      app: 'terminal',
      layout: { x: 232, y: 24, width: 720, height: 480 },
    })
  })

  it('keeps every window inside a small screen', () => {
    for (const { layout } of defaultWindows(1024, 700)) {
      expect(layout.x).toBeGreaterThanOrEqual(0)
      expect(layout.x + layout.width).toBeLessThanOrEqual(1024)
      expect(layout.y + layout.height).toBeLessThanOrEqual(700)
    }
  })
})
