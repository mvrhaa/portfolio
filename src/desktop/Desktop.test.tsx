import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useWindowStore } from '@/wm/windowStore'
import { Desktop } from './Desktop'

describe('Desktop', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('renders the desktop layout region', () => {
    render(<Desktop />)

    expect(screen.getByRole('main', { name: 'desktop' })).toBeInTheDocument()
  })

  it('renders and controls a store-bound window', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)

    const windowRegion = screen.getByRole('region', { name: 'projects' })
    fireEvent.click(screen.getByRole('button', { name: 'maximize' }))
    expect(windowRegion.closest('article')).toHaveAttribute(
      'data-active',
      'true',
    )

    fireEvent.click(screen.getByRole('button', { name: 'close' }))
    expect(useWindowStore.getState().windows).toHaveLength(0)
  })
})
