import { beforeEach, describe, expect, it } from 'vitest'
import { useWindowStore } from '@/wm/windowStore'
import {
  openStats,
  showStatsView,
  statsLayout,
  statsSlug,
  statsView,
} from './openStats'

const card = { x: 900, y: 40, width: 600, height: 660 }

describe('statsLayout', () => {
  it('opens to the left of the card when there is room', () => {
    expect(statsLayout(card, 1600, 900)).toEqual({
      width: 720,
      height: 560,
      x: 900 - 16 - 720,
      y: 40,
    })
  })

  it('opens to the right of the card when the left is too narrow', () => {
    const left = { ...card, x: 100 }
    expect(statsLayout(left, 1600, 900).x).toBe(100 + 600 + 16)
  })

  it('stays on the screen when neither side has room', () => {
    const middle = { ...card, x: 400 }
    expect(statsLayout(middle, 1200, 900).x).toBe(1200 - 720)
  })

  it('opens in the middle of the desktop without a card', () => {
    expect(statsLayout(undefined, 1600, 900)).toEqual({
      width: 720,
      height: 560,
      x: 440,
      y: 150,
    })
  })

  it('fits a small screen and keeps above the taskbar', () => {
    const layout = statsLayout({ ...card, y: 500 }, 640, 480)
    expect(layout.width).toBe(640)
    expect(layout.height).toBe(440)
    expect(layout.y).toBe(0)
  })
})

describe('openStats', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('opens one statistics window and switches it to another project', () => {
    openStats('murha-me')
    openStats('project-2', 'lanes')

    const windows = useWindowStore.getState().windows
    expect(windows).toHaveLength(1)
    expect(statsSlug(windows[0].props)).toBe('project-2')
    expect(statsView(windows[0].props)).toBe('lanes')
  })

  it('reads nothing from props that are not there', () => {
    expect(statsSlug(undefined)).toBe('')
    expect(statsView({ slug: 'murha-me' })).toBeUndefined()
  })
})

describe('showStatsView', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('changes the view of the open statistics', () => {
    openStats('murha-me')
    showStatsView('murha-me', 'modules')

    const [stats] = useWindowStore.getState().windows
    expect(stats.props).toEqual({ slug: 'murha-me', view: 'modules' })
  })
})
