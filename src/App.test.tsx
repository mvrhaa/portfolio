import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { strings } from '@/strings'
import App from './App'

describe('App', () => {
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
})
