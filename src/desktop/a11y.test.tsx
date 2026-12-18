import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useWindowStore } from '@/wm/windowStore'
import { Desktop } from './Desktop'

describe('the desktop for the keyboard and screen readers', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
    useWindowStore.setState({ seeded: true })
  })

  it('starts with a link past the windows to the plain list', () => {
    render(<Desktop />)

    const skip = screen.getByRole('link', { name: 'skip to the plain list' })
    expect(skip).toHaveAttribute('href', '/list')
    // the first thing Tab reaches
    const first = screen
      .getByRole('main', { name: 'desktop' })
      .querySelector('a, button, [tabindex]:not([tabindex="-1"])')
    expect(first).toBe(skip)
  })

  it('makes every window a non-modal dialog named by its title', () => {
    useWindowStore.getState().openWindow('about.txt')
    render(<Desktop />)

    const window = screen.getByRole('dialog', { name: 'about.txt' })
    expect(window).toHaveAttribute('aria-modal', 'false')
  })
})
