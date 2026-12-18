import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { experience } from '@/content/texts'
import { Experience } from './Experience'

describe('Experience', () => {
  it('lists every entry of experience.json in its order', () => {
    render(<Experience />)

    const timeline = screen.getByRole('list', {
      name: 'experience, newest first',
    })
    const entries = within(timeline).getAllByRole('listitem')
    expect(entries).toHaveLength(experience.length)
    expect(
      within(timeline)
        .getAllByRole('heading')
        .map((heading) => heading.textContent),
    ).toEqual(experience.map((entry) => entry.title))
  })

  it('shows the period, the place, the kind and the summary', () => {
    render(<Experience />)

    const [first] = screen.getAllByRole('listitem')
    const entry = experience[0]
    expect(within(first).getByText(entry.period)).toBeInTheDocument()
    expect(within(first).getByText(entry.place)).toBeInTheDocument()
    expect(within(first).getByText(entry.kind)).toBeInTheDocument()

    const withSummary = experience.findIndex((item) => item.summary)
    expect(
      within(screen.getAllByRole('listitem')[withSummary]).getByText(
        experience[withSummary].summary!,
      ),
    ).toBeInTheDocument()
  })
})
