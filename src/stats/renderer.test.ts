import { describe, expect, it, vi } from 'vitest'
import {
  drawPoints,
  fieldLayout,
  prepareCanvas,
  type Palette,
} from './renderer'

const palette: Palette = {
  background: 'black',
  added: 'white',
  removed: 'red',
  guide: 'grey',
  label: 'grey',
  font: 'monospace',
}

function fakeContext() {
  const fills: string[] = []
  const context = {
    fillStyle: '',
    fillRect: vi.fn(function (this: { fillStyle: string }) {
      fills.push(this.fillStyle)
    }),
  }
  return { context, fills }
}

describe('renderer', () => {
  it('draws nothing on a canvas without a size', () => {
    const canvas = document.createElement('canvas')
    expect(prepareCanvas(canvas, 0, 300, 2)).toBeNull()
  })

  it('gives the canvas device pixels for the pixel ratio', () => {
    const canvas = document.createElement('canvas')
    const setTransform = vi.fn()
    vi.spyOn(canvas, 'getContext').mockReturnValue({
      setTransform,
      clearRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D)

    expect(prepareCanvas(canvas, 300, 200, 2)).not.toBeNull()
    expect([canvas.width, canvas.height]).toEqual([600, 400])
    expect(setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0)
  })

  it('draws the added points, then the removed ones over them', () => {
    const { context, fills } = fakeContext()
    const points = { count: 3, removed: new Uint8Array([1, 0, 0]) }
    const positions = new Float32Array([1, 1, 2, 2, 3, 3])

    drawPoints(
      context as unknown as CanvasRenderingContext2D,
      points,
      positions,
      palette,
    )

    expect(context.fillRect).toHaveBeenCalledTimes(3)
    expect(fills).toEqual(['white', 'white', 'red'])
  })

  it('waits with every point inside the box', () => {
    const positions = fieldLayout({ count: 500 }, 320, 200)
    for (let i = 0; i < 500; i++) {
      expect(positions[2 * i]).toBeGreaterThan(0)
      expect(positions[2 * i]).toBeLessThan(320)
      expect(positions[2 * i + 1]).toBeGreaterThan(0)
      expect(positions[2 * i + 1]).toBeLessThan(200)
    }
  })
})
