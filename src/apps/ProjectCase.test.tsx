import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { Desktop } from '@/desktop/Desktop'
import { useWindowStore } from '@/wm/windowStore'
import { neighbourSlug, openProject } from './openProject'
import { ProjectCase } from './ProjectCase'

function cardSlug() {
  return useWindowStore
    .getState()
    .windows.find((window) => window.app === 'project')?.props?.slug
}

describe('neighbourSlug', () => {
  it('steps through the projects in their order', () => {
    expect(neighbourSlug('project-2', 1)).toBe('project-3')
    expect(neighbourSlug('project-2', -1)).toBe('project-1')
  })

  it('goes round from the last to the first and back', () => {
    expect(neighbourSlug('project-6', 1)).toBe('project-1')
    expect(neighbourSlug('project-1', -1)).toBe('project-6')
  })

  it('has nothing for an unknown project', () => {
    expect(neighbourSlug('project-99', 1)).toBeUndefined()
  })
})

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
    window.history.replaceState(null, '', '/p/project-3')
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

  it('flips to the next and the previous project with its buttons', () => {
    window.history.replaceState(null, '', '/p/project-2')
    render(<Desktop />)

    expect(screen.getByText('2 / 6')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'next project' }))
    expect(cardSlug()).toBe('project-3')
    expect(
      screen.getByRole('heading', { name: 'Project 3' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'previous project' }))
    fireEvent.click(screen.getByRole('button', { name: 'previous project' }))
    expect(cardSlug()).toBe('project-1')
  })

  it('flips with ← and → while it is the front window', () => {
    openProject('project-2')
    render(<ProjectCase slug="project-2" active />)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(cardSlug()).toBe('project-3')

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(cardSlug()).toBe('project-1')
  })

  it('leaves the arrows alone behind another window or in a field', () => {
    openProject('project-2')
    const { rerender } = render(<ProjectCase slug="project-2" />)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(cardSlug()).toBe('project-2')

    rerender(
      <>
        <ProjectCase slug="project-2" active />
        <input aria-label="field" />
      </>,
    )
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'field' }), {
      key: 'ArrowRight',
    })
    expect(cardSlug()).toBe('project-2')
  })
})
