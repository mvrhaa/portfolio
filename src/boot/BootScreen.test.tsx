import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BootScreen } from './BootScreen'

describe('BootScreen', () => {
  it('treats Escape like any other key', () => {
    const onExit = vi.fn()
    render(<BootScreen onExit={onExit} />)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.getByText(/^ready ·/)).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onExit).toHaveBeenCalledOnce()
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
