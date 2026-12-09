import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import CaseText from './CaseText'

describe('CaseText', () => {
  it('renders the sections of case.md under the card title', () => {
    render(
      <CaseText
        source={'# Project 2\n\nIntro.\n\n## Problem\n\n- one\n- two'}
      />,
    )

    expect(screen.queryByText('Project 2')).not.toBeInTheDocument()
    expect(screen.getByText('Intro.')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 4, name: 'Problem' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('keeps a first heading that is not a # title', () => {
    render(<CaseText source={'## Problem\n\nText.'} />)

    expect(
      screen.getByRole('heading', { level: 4, name: 'Problem' }),
    ).toBeInTheDocument()
  })

  it('drops raw HTML instead of rendering it', () => {
    const { container } = render(
      <CaseText
        source={
          'Text <img src=x onerror="alert(1)"> more\n\n<script>alert(1)</script>\n\n<iframe src="https://example.com"></iframe>'
        }
      />,
    )

    expect(container.querySelector('img, script, iframe')).toBeNull()
  })

  it('does not keep javascript: links', () => {
    render(<CaseText source={'[click](javascript:alert(1))'} />)

    expect(screen.getByText('click').closest('a')).not.toHaveAttribute(
      'href',
      expect.stringContaining('javascript'),
    )
  })

  it('opens links to other sites in a new tab, without an opener', () => {
    render(
      <CaseText
        source={'[site](https://example.com) and [card](/p/project-3)'}
      />,
    )

    const site = screen.getByRole('link', { name: 'site' })
    expect(site).toHaveAttribute('target', '_blank')
    expect(site).toHaveAttribute('rel', 'noopener noreferrer')

    const card = screen.getByRole('link', { name: 'card' })
    expect(card).toHaveAttribute('href', '/p/project-3')
    expect(card).not.toHaveAttribute('target')
  })
})
