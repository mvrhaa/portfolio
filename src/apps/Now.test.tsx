import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { now } from '@/content/texts'
import { desktopIcons, resolveApp, windowTitle } from './apps'
import { Now } from './Now'

describe('Now', () => {
  it('shows a row for every part of now.json', () => {
    render(<Now />)

    const list = screen.getByLabelText('what I am doing now')
    const rows = within(list).getAllByRole('term')
    expect(rows.map((row) => row.textContent)).toEqual([
      'studying',
      'working on',
      'learning',
      'looking for',
    ])
    expect(screen.getByText(now.studying)).toBeInTheDocument()
    expect(screen.getByText(now.learning.join(' · '))).toBeInTheDocument()
    expect(screen.getByText(now.lookingFor)).toBeInTheDocument()
  })

  it('opens by name but has no desktop icon', () => {
    expect(resolveApp('now')?.id).toBe('now.json')
    expect(desktopIcons.map((app) => app.id)).not.toContain('now.json')
    expect(windowTitle('now.json')).toBe("now — what I'm doing")
  })
})
