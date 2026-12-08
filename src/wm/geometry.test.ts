import { describe, expect, it } from 'vitest'
import { resizeBounds } from './geometry'

const start = { x: 200, y: 100, width: 600, height: 400 }
const area = { width: 1440, height: 860 }

describe('resizeBounds', () => {
  it('changes only the width from a side and only the height from the top', () => {
    expect(resizeBounds(start, 'e', 120, 80, area)).toEqual({
      ...start,
      width: 720,
    })
    expect(resizeBounds(start, 'n', 50, -60, area)).toEqual({
      ...start,
      y: 40,
      height: 460,
    })
  })

  it('changes both from a corner, keeping the opposite corner in place', () => {
    expect(resizeBounds(start, 'nw', -50, -30, area)).toEqual({
      x: 150,
      y: 70,
      width: 650,
      height: 430,
    })
    expect(resizeBounds(start, 'se', -100, 60, area)).toEqual({
      ...start,
      width: 500,
      height: 460,
    })
  })

  it('stops at the minimum size however far it is pulled', () => {
    expect(resizeBounds(start, 'se', -2000, -2000, area)).toEqual({
      ...start,
      width: 320,
      height: 180,
    })
    expect(resizeBounds(start, 'w', 2000, 0, area)).toEqual({
      ...start,
      x: 480,
      width: 320,
    })
  })

  it('never grows past the desktop', () => {
    expect(resizeBounds(start, 'se', 5000, 5000, area)).toEqual({
      ...start,
      width: 1240,
      height: 760,
    })
    expect(resizeBounds(start, 'nw', -5000, -5000, area)).toEqual({
      x: 0,
      y: 0,
      width: 800,
      height: 500,
    })
  })
})
