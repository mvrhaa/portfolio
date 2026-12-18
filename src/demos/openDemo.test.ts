import { beforeEach, describe, expect, it } from 'vitest'
import { windowTitle } from '@/apps/apps'
import { useWindowStore } from '@/wm/windowStore'
import { demoSlug, openDemo } from './openDemo'

describe('openDemo', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('opens one demo window and switches it to another project', () => {
    openDemo('project-1')
    openDemo('project-3')

    const windows = useWindowStore.getState().windows
    expect(windows).toHaveLength(1)
    expect(windows[0].app).toBe('demo')
    expect(demoSlug(windows[0].props)).toBe('project-3')
    expect(windowTitle('demo', windows[0].props)).toBe('project-3 — demo')
  })

  it('opens beside the project card', () => {
    const { openWindow } = useWindowStore.getState()
    openWindow(
      'project',
      { slug: 'project-1' },
      {
        x: 900,
        y: 40,
        width: 600,
        height: 660,
      },
    )

    openDemo('project-1')

    const demo = useWindowStore
      .getState()
      .windows.find((window) => window.app === 'demo')
    expect(demo?.x).toBe(900 - 16 - demo!.width)
    expect(demo?.y).toBe(40)
  })

  it('reads nothing from props that are not there', () => {
    expect(demoSlug(undefined)).toBe('')
  })
})
