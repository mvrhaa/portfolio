import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { projects } from '@/content/registry'
import { Desktop } from '@/desktop/Desktop'
import { useWindowStore } from '@/wm/windowStore'
import { ListPage } from './ListPage'

vi.mock('@/router/goTo', () => ({ goTo: vi.fn() }))
const { goTo } = await import('@/router/goTo')

describe('ListPage', () => {
  it('lists every project with a link to its card', () => {
    render(<ListPage />)

    const list = screen.getByRole('region', { name: 'projects' })
    const items = within(list).getAllByRole('article')
    expect(items).toHaveLength(projects.length)
    for (const project of projects) {
      expect(
        within(list).getByRole('link', { name: project.title }),
      ).toHaveAttribute('href', `/p/${project.slug}`)
    }
  })

  it('has every section, a heading each, and the way back', () => {
    render(<ListPage />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Ruslan Murha',
    )
    for (const name of [
      'about',
      'now',
      'projects',
      'experience',
      'achievements',
      'contact',
    ]) {
      expect(
        screen.getByRole('heading', { level: 2, name }),
      ).toBeInTheDocument()
    }
    expect(
      screen.getByRole('link', { name: 'murha.rrr@gmail.com' }),
    ).toHaveAttribute('href', 'mailto:murha.rrr@gmail.com')
    expect(
      screen.getByRole('link', { name: '← back to the desktop version' }),
    ).toHaveAttribute('href', '/')
  })

  it('is what /list shows, without the boot screen', () => {
    window.history.replaceState(null, '', '/list')
    render(<App />)

    expect(screen.getByRole('region', { name: 'projects' })).toBeVisible()
    expect(screen.queryByText(/press any key/i)).toBeNull()
  })
})

describe('the L key', () => {
  beforeEach(() => {
    vi.mocked(goTo).mockClear()
    useWindowStore.getState().resetWindows()
    useWindowStore.setState({ seeded: true })
  })

  it('opens the list from the desktop', () => {
    render(<Desktop />)

    fireEvent.keyDown(document.body, { key: 'l' })

    expect(goTo).toHaveBeenCalledWith('/list')
  })

  it('is a letter like any other in a field', () => {
    render(
      <>
        <Desktop />
        <input aria-label="field" />
      </>,
    )

    fireEvent.keyDown(screen.getByLabelText('field'), { key: 'l' })

    expect(goTo).not.toHaveBeenCalled()
  })
})
