import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { About } from './About'
import { Achievements } from './Achievements'

describe('Achievements', () => {
  it('lists every achievement and marks the courses in progress', () => {
    render(<Achievements />)

    const items = within(
      screen.getByRole('list', { name: 'achievements' }),
    ).getAllByRole('listitem')
    expect(items).toHaveLength(5)
    expect(items[3]).toHaveTextContent(
      'Red Hat Academy, Linux Fundamentals [in progress]',
    )
    expect(items[4]).toHaveTextContent(
      'AWS Academy, Cloud Architecting [in progress]',
    )
  })

  it('links the certificates to Credly in a new tab', () => {
    render(<Achievements />)

    const links = screen.getAllByRole('link', { name: 'verify on credly' })
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://www.credly.com/go/WZQGixyS',
      'https://www.credly.com/badges/309205c8-b747-41ba-9841-b37fa36c0089',
    ])
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank')
    }
  })
})

describe('About', () => {
  it('shows the bio, what I work with and the languages I speak', () => {
    render(<About />)

    expect(
      screen.getByText(/second-year Computer Science student/),
    ).toBeVisible()
    const skills = screen.getByRole('region', { name: 'what I work with' })
    expect(skills).toHaveTextContent('Networking:TCP/IP, UDP, DNS')
    expect(screen.getByText(/I speak English \(C1\)/)).toBeVisible()
  })
})
