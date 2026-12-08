import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BootScreen } from './BootScreen'

describe('BootScreen', () => {
  it('lists the three areas under the emblem', () => {
    render(<BootScreen onExit={vi.fn()} />)

    const areas = screen.getByRole('list', { name: 'what I do' })
    const items = within(areas).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual([
      '守Defend',
      '築Build',
      '雲Cloud',
    ])
  })

  it('treats Escape like any other key', () => {
    const onExit = vi.fn()
    render(<BootScreen onExit={onExit} />)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.getByText(/^ready ·/)).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onExit).toHaveBeenCalledOnce()
  })

  it('blocks text selection only while it is shown', () => {
    const { unmount } = render(<BootScreen onExit={vi.fn()} />)
    const selectName = new Event('selectstart', {
      bubbles: true,
      cancelable: true,
    })
    screen.getByRole('heading', { level: 1 }).dispatchEvent(selectName)
    expect(selectName.defaultPrevented).toBe(true)

    unmount()
    const selectLater = new Event('selectstart', {
      bubbles: true,
      cancelable: true,
    })
    document.body.dispatchEvent(selectLater)
    expect(selectLater.defaultPrevented).toBe(false)
  })
})

describe('BootScreen with reduced motion', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia')
  })

  it('shows the final frame right away', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        addEventListener() {},
        removeEventListener() {},
      }),
    })

    render(<BootScreen onExit={vi.fn()} />)

    expect(screen.getByText(/^ready ·/)).toBeInTheDocument()
    expect(screen.getByText(/^loading stack/)).toHaveAttribute(
      'data-shown',
      'true',
    )
  })
})
