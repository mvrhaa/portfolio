import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { Desktop } from '@/desktop/Desktop'
import { useWindowStore } from '@/wm/windowStore'
import { openProject } from './openProject'
import { ProjectCase } from './ProjectCase'

describe('ProjectCase', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
    useWindowStore.setState({ seeded: true })
  })

  it('shows the cover, title and summary of the project', () => {
    render(<ProjectCase slug="project-2" />)

    expect(
      screen.getByRole('heading', { name: 'Project 2' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/^Description project 2/)).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'cover of Project 2' }),
    ).toHaveAttribute(
      'src',
      expect.stringContaining('/content/projects/project-2/cover.webp'),
    )
  })

  it('lists the role, the stack and the year', () => {
    render(<ProjectCase slug="project-2" />)

    const facts = screen
      .getAllByRole('term')
      .map((term) => [term.textContent, term.nextSibling?.textContent])
    expect(facts).toEqual([
      ['role', 'Role in project'],
      ['stack', 'Tool 1 · Tool 2'],
      ['year', '2026'],
    ])
  })

  it('says when there is no such project and offers the explorer', () => {
    render(<ProjectCase slug="project-99" />)

    expect(
      screen.getByText('no such project:').parentElement,
    ).toHaveTextContent('no such project: project-99')
    fireEvent.click(screen.getByRole('button', { name: /open C:\\projects/ }))
    expect(useWindowStore.getState().windows).toEqual([
      expect.objectContaining({ app: 'projects' }),
    ])
  })

  it('opens in its own window titled after the project', () => {
    openProject('project-3')
    render(<Desktop />)

    expect(
      screen.getByRole('region', { name: 'project-3 — case' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'project-3 — case' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Project 3' }),
    ).toBeInTheDocument()
  })
})
