import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Contact } from './Contact'

describe('Contact', () => {
  it('links the email address', () => {
    render(<Contact />)

    expect(
      screen.getByRole('link', { name: 'murha.rrr@gmail.com' }),
    ).toHaveAttribute('href', 'mailto:murha.rrr@gmail.com')
  })

  it('shows each profile by its name and opens it in a new tab', () => {
    render(<Contact />)

    const links = within(screen.getByRole('list', { name: 'links' }))
    const expected = {
      linkedin: 'https://www.linkedin.com/in/ruslan-murha-08309638a/',
      github: 'https://github.com/mvrhaa',
      telegram: 'https://t.me/mvrhaa',
    }

    for (const [name, href] of Object.entries(expected)) {
      const link = links.getByRole('link', { name })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })
})
