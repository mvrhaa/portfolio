import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button, ExternalButton } from './Button'
import { Divider } from './Divider'
import { Keycap } from './Keycap'
import { Tag } from './Tag'
import { WindowChrome } from './WindowChrome'

describe('ui primitives', () => {
  it('renders a keycap as a kbd element', () => {
    render(<Keycap>ESC</Keycap>)

    expect(screen.getByText('ESC').tagName).toBe('KBD')
  })

  it('renders a tag with its text', () => {
    render(<Tag tone="accent">Role type</Tag>)

    expect(screen.getByText('Role type')).toBeInTheDocument()
  })

  it('renders a divider as a separator', () => {
    render(<Divider />)

    expect(screen.getByRole('separator')).toBeInTheDocument()
  })

  it('renders a window with a titled region and all controls', () => {
    render(<WindowChrome title="PROJECT-2 — CASE">body</WindowChrome>)

    expect(
      screen.getByRole('region', { name: 'PROJECT-2 — CASE' }),
    ).toHaveTextContent('body')
    expect(screen.getAllByRole('button')).toHaveLength(3)
  })

  it('renders only the window controls it is given', () => {
    render(
      <WindowChrome title="ABOUT.TXT" controls={['close']}>
        body
      </WindowChrome>,
    )

    expect(screen.getByRole('button', { name: 'close' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'minimize' })).toBeNull()
  })

  it('keeps brackets out of the button name', () => {
    render(<Button variant="primary">open full case</Button>)

    const button = screen.getByRole('button', { name: 'open full case' })
    expect(button).toHaveAttribute('type', 'button')
  })

  it('opens an external button in a new tab without an opener or referrer', () => {
    render(<ExternalButton href="https://example.com/">live</ExternalButton>)

    const link = screen.getByRole('link', { name: 'live' })
    expect(link).toHaveAttribute('href', 'https://example.com/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
