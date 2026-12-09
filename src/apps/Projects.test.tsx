import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { projects } from '@/content/registry'
import { Projects } from './Projects'

describe('Projects', () => {
  it('lists every project with its type and year, in order', () => {
    render(<Projects />)

    const table = screen.getByRole('table', { name: 'projects' })
    const rows = within(table).getAllByRole('row').slice(1)

    expect(rows).toHaveLength(projects.length)
    expect(rows.map((row) => row.textContent)).toEqual(
      projects.map(
        (project) => `${project.slug}/${project.tags[0]}${project.year}`,
      ),
    )
  })

  it('has name, type and year columns', () => {
    render(<Projects />)

    expect(
      screen.getAllByRole('columnheader').map((cell) => cell.textContent),
    ).toEqual(['name', 'type', 'year'])
  })
})
