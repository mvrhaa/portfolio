import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useWindowStore } from '@/wm/windowStore'
import { Contact } from './Contact'
import { Mail } from './Mail'
import { mailLayout } from './mailLayout'

describe('Contact', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('puts gmail and the profiles in one row', () => {
    render(<Contact />)

    const row = within(screen.getByRole('list', { name: 'links' }))
    expect(
      row.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual(['gmail', 'linkedin', 'github', 'telegram'])
  })

  it('opens each profile in a new tab', () => {
    render(<Contact />)

    const expected = {
      linkedin: 'https://www.linkedin.com/in/ruslan-murha-08309638a/',
      github: 'https://github.com/mvrhaa',
      telegram: 'https://t.me/mvrhaa',
    }
    for (const [name, href] of Object.entries(expected)) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('opens the gmail window under the contact window instead of a letter', () => {
    const frame = { x: 300, y: 200, width: 600, height: 96 }
    render(<Contact frame={frame} />)

    const gmail = screen.getByRole('button', { name: 'gmail' })
    expect(gmail).not.toHaveAttribute('href')
    fireEvent.click(gmail)

    expect(useWindowStore.getState().windows).toEqual([
      expect.objectContaining({ app: 'gmail', x: 340, y: 304 }),
    ])
  })

  it('shows only the address in the gmail window', () => {
    render(<Mail />)

    expect(screen.getByText('murha.rrr@gmail.com')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('mailLayout', () => {
  it('opens above the contact window when there is no room under it', () => {
    const contact = { x: 1400, y: 820, width: 400, height: 96 }

    expect(mailLayout(contact, 1680, 998)).toEqual({
      x: 1320,
      y: 716,
      width: 360,
      height: 96,
    })
  })
})
