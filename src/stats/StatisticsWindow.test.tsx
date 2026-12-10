import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StatisticsWindow from './StatisticsWindow'

describe('StatisticsWindow', () => {
  it('reads the history of a project and sums it up', async () => {
    render(<StatisticsWindow slug="murha-me" />)

    expect(screen.getByText('reading the git log…')).toBeInTheDocument()
    expect(
      await screen.findByText(/^\d+ commits · [\d\s]+ lines · /),
    ).toBeInTheDocument()
  })

  it('says when a project has no statistics', async () => {
    render(<StatisticsWindow slug="project-2" />)

    expect(
      await screen.findByText('no statistics for project-2'),
    ).toBeInTheDocument()
  })
})
