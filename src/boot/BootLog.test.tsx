import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BootLog } from './BootLog'
import { formatLogLine } from './logLine'

const entries = [
  { label: 'profile', status: 'OK' },
  { label: 'mounting /projects', status: '6 found' },
]

describe('formatLogLine', () => {
  it('fills the gap with dots up to the width', () => {
    expect(formatLogLine({ label: 'profile', status: 'OK' }, 20)).toBe(
      'profile ......... OK',
    )
  })

  it('keeps at least three dots for long labels', () => {
    expect(formatLogLine({ label: 'a long label', status: 'OK' }, 10)).toBe(
      'a long label ... OK',
    )
  })
})

describe('BootLog', () => {
  it('shows only the lines that are already booted', () => {
    render(<BootLog entries={entries} shown={1} />)

    expect(screen.getByText(/^profile/)).toBeVisible()
    expect(screen.getByText(/^mounting/)).toHaveAttribute('data-shown', 'false')
  })
})
