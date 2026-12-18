import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Desktop } from '@/desktop/Desktop'
import { useWindowStore } from './windowStore'

function phone() {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: query === '(max-width: 767px)',
      addEventListener() {},
      removeEventListener() {},
    }),
  })
}

describe('windows on a phone', () => {
  beforeEach(() => {
    phone()
    useWindowStore.getState().resetWindows()
  })
  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia')
  })

  it('starts on the icons, with no window open', () => {
    render(<Desktop />)

    expect(useWindowStore.getState().windows).toEqual([])
    expect(
      screen.getByRole('button', { name: 'Open about.txt' }),
    ).toBeInTheDocument()
  })

  it('opens a window as a sheet that back closes', () => {
    render(<Desktop />)
    fireEvent.doubleClick(
      screen.getByRole('button', { name: 'Open about.txt' }),
    )

    const sheet = screen.getByRole('region', { name: 'about.txt' })
    const frame = sheet.closest('article')!
    // no position of its own: the sheet takes the screen
    expect(frame.style.left).toBe('')
    expect(frame.querySelector('[data-edge]')).toBeNull()
    expect(screen.queryByRole('button', { name: 'minimize' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /back/ }))
    expect(useWindowStore.getState().windows).toEqual([])
  })
})
