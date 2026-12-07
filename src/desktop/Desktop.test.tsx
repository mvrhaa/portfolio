import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Desktop } from './Desktop'

describe('Desktop', () => {
  it('renders the desktop layout region', () => {
    render(<Desktop />)

    expect(screen.getByRole('main', { name: 'desktop' })).toBeInTheDocument()
  })
})
