import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { About } from './About'
import { Achievements } from './Achievements'

describe('Achievements', () => {
  it('lists every achievement, all of them done', () => {
    render(<Achievements />)

    const items = within(
      screen.getByRole('list', { name: 'achievements' }),
    ).getAllByRole('listitem')
    expect(items).toHaveLength(5)
    expect(items[3]).toHaveTextContent('Red Hat Academy, Linux Fundamentals')
    expect(items[4]).toHaveTextContent(
      'AWS Academy Graduate, Cloud Architecting',
    )
    expect(screen.queryByText('[in progress]')).toBeNull()
    expect(screen.queryByText(/I led a team/)).toBeNull()
  })

  it('links the certificates to Credly in a new tab', () => {
    render(<Achievements />)

    const links = screen.getAllByRole('link', { name: 'view on credly' })
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://www.credly.com/go/WZQGixyS',
      'https://www.credly.com/badges/309205c8-b747-41ba-9841-b37fa36c0089',
      'https://www.credly.com/badges/90508b1b-481d-4329-9330-f6867c31f199',
      'https://www.credly.com/badges/1bb9fc62-f1d2-4bee-8ee5-e5fd3b99cf92',
    ])
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank')
    }
  })
})

describe('About', () => {
  it('shows the bio and the languages I speak, without the skills', () => {
    render(<About />)

    expect(
      screen.getByText(/software engineering and quantum computing/),
    ).toBeVisible()
    expect(screen.getByText(/I speak English \(C1\)/)).toBeVisible()
    expect(screen.queryByText(/OWASP/)).toBeNull()
  })
})
