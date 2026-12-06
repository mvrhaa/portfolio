import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { UiPlayground } from './UiPlayground'

describe('UiPlayground', () => {
  it('shows every component section', () => {
    render(<UiPlayground />)

    for (const title of [
      'colors',
      'type scale',
      'fonts',
      'spacing',
      'keycap',
      'tag',
      'divider',
      'button',
      'window',
    ]) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    }
  })
})
