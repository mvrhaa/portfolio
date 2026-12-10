import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useWindowStore } from '@/wm/windowStore'
import { openStats, statsView } from './openStats'
import StatisticsWindow from './StatisticsWindow'

function shownView() {
  const stats = useWindowStore
    .getState()
    .windows.find((window) => window.app === 'stats')
  return statsView(stats?.props)
}

describe('StatisticsWindow', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('reads the history of a project and sums it up', async () => {
    render(<StatisticsWindow slug="murha-me" />)

    expect(screen.getByText('reading the git log…')).toBeInTheDocument()
    expect(
      await screen.findByText(/^\d+ commits · [\d\s]+ lines · /),
    ).toBeInTheDocument()
  })

  it('says when a project has no statistics', async () => {
    render(<StatisticsWindow slug="project-2" />)

    expect(
      await screen.findByText('no statistics for project-2'),
    ).toBeInTheDocument()
  })

  it('names the view it shows, clock first', async () => {
    render(<StatisticsWindow slug="murha-me" />)

    expect(await screen.findByText('commits by hour of day')).toBeVisible()
    expect(screen.getByRole('button', { name: 'clock' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByText('$ signal --view').parentElement).toHaveTextContent(
      '$ signal --view clock',
    )
  })

  it('describes the picture to screen readers', async () => {
    render(<StatisticsWindow slug="murha-me" />)

    const picture = await screen.findByRole('img', {
      name: 'commits by hour of day',
    })
    expect(picture).toHaveAccessibleDescription(
      /^\d+ commits, .*Most changed folders: .*Busiest hour: /,
    )
  })

  it('switches the view with the buttons under the picture', async () => {
    openStats('murha-me')
    render(<StatisticsWindow slug="murha-me" />)

    fireEvent.click(await screen.findByRole('button', { name: 'lanes' }))

    expect(shownView()).toBe('lanes')
  })

  it('goes round the views with ← → and picks one with 1–4', async () => {
    openStats('murha-me', 'clock')
    const { rerender } = render(
      <StatisticsWindow slug="murha-me" view="clock" active />,
    )
    await screen.findByRole('button', { name: 'clock' })

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(shownView()).toBe('lanes')

    rerender(<StatisticsWindow slug="murha-me" view="lanes" active />)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(shownView()).toBe('clock')

    fireEvent.keyDown(window, { key: '3' })
    expect(shownView()).toBe('modules')
  })

  it('leaves the keys alone behind another window', async () => {
    openStats('murha-me', 'clock')
    render(<StatisticsWindow slug="murha-me" view="clock" />)
    await screen.findByRole('button', { name: 'clock' })

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    fireEvent.keyDown(window, { key: '2' })

    expect(shownView()).toBe('clock')
  })
})
