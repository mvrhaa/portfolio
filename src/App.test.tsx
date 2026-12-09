import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { strings } from '@/strings'
import { useWindowStore } from '@/wm/windowStore'
import App from './App'

describe('App', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
    useWindowStore.setState({ seeded: false })
  })

  it('starts on the boot screen with the emblem', () => {
    render(<App />)

    expect(
      screen.getByRole('img', { name: strings.boot.emblem }),
    ).toBeInTheDocument()
  })

  it('names the page with the wordmark heading', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'ruslan.murha' }),
    ).toBeInTheDocument()
  })

  it('finishes the boot on the first key and opens the desktop on the next', () => {
    render(<App />)

    fireEvent.keyDown(window, { key: 'a' })
    expect(screen.getByText(/^ready ·/)).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'a' })
    expect(screen.getByRole('main', { name: 'desktop' })).toBeInTheDocument()
  })

  it('boots on a click or tap too', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('main'))
    fireEvent.click(screen.getByRole('main'))

    expect(screen.getByRole('main', { name: 'desktop' })).toBeInTheDocument()
  })

  it('ignores modifier keys and shortcuts', () => {
    render(<App />)

    fireEvent.keyDown(window, { key: 'Shift' })
    fireEvent.keyDown(window, { key: 'r', metaKey: true })

    expect(screen.getByText(/^booting…/)).toBeInTheDocument()
  })

  it('opens straight on the desktop on the second visit', () => {
    render(<App />).unmount()
    render(<App />)

    expect(screen.getByRole('main', { name: 'desktop' })).toBeInTheDocument()
  })

  it('plays the boot again with ?boot=1', () => {
    render(<App />).unmount()
    window.history.replaceState(null, '', '/?boot=1')
    render(<App />)

    expect(
      screen.getByRole('img', { name: strings.boot.emblem }),
    ).toBeInTheDocument()
  })

  it('opens a link to a project on the desktop with its card in front', () => {
    window.history.replaceState(null, '', '/p/project-2')
    render(<App />)

    expect(screen.getByRole('main', { name: 'desktop' })).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'project-2 — case' }),
    ).toBeInTheDocument()
    const { windows, activeWindowId } = useWindowStore.getState()
    const card = windows.find((window) => window.app === 'project')!
    expect(card.id).toBe(activeWindowId)
    expect(card.zIndex).toBe(
      Math.max(...windows.map((window) => window.zIndex)),
    )
  })

  it('plays the boot before a project with ?boot=1', () => {
    window.history.replaceState(null, '', '/p/project-2?boot=1')
    render(<App />)

    expect(
      screen.getByRole('img', { name: strings.boot.emblem }),
    ).toBeInTheDocument()
  })

  it('says so when a link names no project', () => {
    window.history.replaceState(null, '', '/p/project-99')
    render(<App />)

    expect(
      screen.getByText('no such project:').parentElement,
    ).toHaveTextContent('project-99')
  })
})
