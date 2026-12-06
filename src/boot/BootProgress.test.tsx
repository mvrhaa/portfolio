import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BootProgress } from './BootProgress'

describe('BootProgress', () => {
  it('reports the sequence progress as a percent', () => {
    render(<BootProgress value={0.6} />)

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '60',
    )
    expect(screen.getByText(/booting… 60%/)).toBeInTheDocument()
  })

  it('says ready when the sequence is done', () => {
    render(<BootProgress value={1} />)

    expect(screen.getByText(/^ready ·/)).toBeInTheDocument()
  })
})
