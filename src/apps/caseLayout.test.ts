import { describe, expect, it } from 'vitest'
import { TASKBAR_HEIGHT } from '@/wm/geometry'
import { windowLayouts } from '@/wm/windowStore'
import { caseLayout, centeredCaseLayout } from './caseLayout'

const { width, height } = windowLayouts.project

describe('caseLayout', () => {
  it('opens to the right of the explorer, top edges in line', () => {
    const explorer = { x: 27, y: 100, width: 700, height: 480 }

    expect(caseLayout(explorer, 1680, 969)).toEqual({
      width,
      height,
      x: 27 + 700 + 16,
      y: 100,
    })
  })

  it('goes against the right side when there is no room next to it', () => {
    const explorer = { x: 600, y: 40, width: 700, height: 480 }

    expect(caseLayout(explorer, 1440, 900).x).toBe(1440 - width)
  })

  it('moves up rather than hang below the taskbar', () => {
    const explorer = { x: 27, y: 500, width: 600, height: 400 }

    expect(caseLayout(explorer, 1680, 969).y).toBe(
      969 - TASKBAR_HEIGHT - height,
    )
  })

  it('fits a small screen', () => {
    const explorer = { x: 0, y: 0, width: 400, height: 300 }

    expect(caseLayout(explorer, 480, 500)).toEqual({
      width: 480,
      height: 500 - TASKBAR_HEIGHT,
      x: 0,
      y: 0,
    })
  })
})

describe('centeredCaseLayout', () => {
  it('puts the card in the middle of the desktop', () => {
    expect(centeredCaseLayout(1680, 969)).toEqual({
      width,
      height,
      x: (1680 - width) / 2,
      y: Math.round((969 - TASKBAR_HEIGHT - height) / 2),
    })
  })

  it('fits a small screen', () => {
    expect(centeredCaseLayout(400, 500)).toEqual({
      width: 400,
      height: 500 - TASKBAR_HEIGHT,
      x: 0,
      y: 0,
    })
  })
})
