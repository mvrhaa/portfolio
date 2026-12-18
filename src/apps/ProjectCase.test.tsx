import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { projects } from '@/content/registry'
import { Desktop } from '@/desktop/Desktop'
import { useWindowStore } from '@/wm/windowStore'
import { neighbourSlug, openProject } from './openProject'
import { ProjectCase } from './ProjectCase'

function card() {
  return useWindowStore
    .getState()
    .windows.find((window) => window.app === 'project')
}

function cardSlug() {
  return card()?.props?.slug
}

describe('neighbourSlug', () => {
  it('steps through the projects in their order', () => {
    expect(neighbourSlug('project-2', 1)).toBe('project-3')
    expect(neighbourSlug('project-2', -1)).toBe('project-1')
  })

  it('goes round from the last to the first and back', () => {
    const first = projects[0].slug
    const last = projects[projects.length - 1].slug
    expect(neighbourSlug(last, 1)).toBe(first)
    expect(neighbourSlug(first, -1)).toBe(last)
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

    const position = projects.findIndex(
      (project) => project.slug === 'project-2',
    )
    expect(
      screen.getByText(`${position + 1} / ${projects.length}`),
    ).toBeInTheDocument()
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

  it('opens the full case from case.md in a maximized window', async () => {
    window.history.replaceState(null, '', '/p/project-2')
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'open full case' }))

    expect(
      await screen.findByRole('heading', { level: 4, name: 'Problem' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Project 2')).toHaveLength(1)
    expect(card()).toEqual(
      expect.objectContaining({
        maximized: true,
        props: { slug: 'project-2', full: true },
      }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'back to card' }))
    expect(
      screen.queryByRole('heading', { name: 'Problem' }),
    ).not.toBeInTheDocument()
    expect(card()).toEqual(
      expect.objectContaining({
        maximized: false,
        props: { slug: 'project-2' },
      }),
    )
  })

  it('offers no full case for a project without case.md', () => {
    render(<ProjectCase slug="project-1" />)

    expect(
      screen.queryByRole('button', { name: 'open full case' }),
    ).not.toBeInTheDocument()
  })

  it('stays in the full case while flipping through projects', () => {
    window.history.replaceState(null, '', '/p/project-2')
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'open full case' }))
    fireEvent.click(screen.getByRole('button', { name: 'next project' }))

    expect(card()).toEqual(
      expect.objectContaining({
        maximized: true,
        props: { slug: 'project-3', full: true },
      }),
    )
    expect(
      screen.getByRole('button', { name: 'back to card' }),
    ).toBeInTheDocument()
  })

  it('links to the live project and its repo in a new tab', () => {
    render(<ProjectCase slug="project-2" />)

    for (const [name, href] of [
      ['live', 'https://example.com/'],
      ['repo', 'https://example.com/repo'],
    ]) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('shows no live or repo link the project does not have', () => {
    render(<ProjectCase slug="project-6" />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('marks a project in progress next to its title', () => {
    const { unmount } = render(<ProjectCase slug="project-6" />)
    expect(screen.getByText('in progress')).toBeInTheDocument()
    unmount()

    render(<ProjectCase slug="project-2" />)
    expect(screen.queryByText('in progress')).not.toBeInTheDocument()
  })

  it('takes the keyboard from the explorer it was opened from', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)
    const grid = screen.getByRole('grid', { name: 'projects' })
    expect(grid).toHaveFocus()

    fireEvent.keyDown(grid, { key: 'Enter' })

    const card = screen.getByRole('region', {
      name: `${projects[0].slug} — case`,
    })
    expect(card).toContainElement(document.activeElement as HTMLElement)
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' })
    expect(grid).toHaveAttribute(
      'aria-activedescendant',
      within(grid).getAllByRole('row')[1].id,
    )
  })

  it('offers statistics only for a project with a stats.json', () => {
    const { rerender } = render(<ProjectCase slug="project-2" />)
    expect(
      screen.queryByRole('button', { name: 'statistics' }),
    ).not.toBeInTheDocument()

    rerender(<ProjectCase slug="murha-me" />)
    fireEvent.click(screen.getByRole('button', { name: 'statistics' }))

    expect(useWindowStore.getState().windows).toEqual([
      expect.objectContaining({ app: 'stats', props: { slug: 'murha-me' } }),
    ])
  })

  it('opens the statistics in a window titled after the project', async () => {
    window.history.replaceState(null, '', '/p/murha-me')
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'statistics' }))

    expect(
      screen.getByRole('button', { name: 'murha-me — statistics' }),
    ).toBeInTheDocument()
    const stats = screen.getByRole('region', {
      name: 'murha-me — statistics',
    })
    expect(
      await within(stats).findByText(/^\d+ commits · /),
    ).toBeInTheDocument()
  })

  it('offers run demo only for a project with a demo', () => {
    const { rerender } = render(<ProjectCase slug="murha-me" />)
    expect(
      screen.queryByRole('button', { name: 'run demo' }),
    ).not.toBeInTheDocument()

    rerender(<ProjectCase slug="project-6" />)
    fireEvent.click(screen.getByRole('button', { name: 'run demo' }))

    expect(useWindowStore.getState().windows).toEqual([
      expect.objectContaining({ app: 'demo', props: { slug: 'project-6' } }),
    ])
  })

  it('runs the demo in a window titled after the project', async () => {
    window.history.replaceState(null, '', '/p/project-6')
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'run demo' }))

    const demo = screen.getByRole('region', { name: 'project-6 — demo' })
    expect(
      await within(demo).findByLabelText('try a password'),
    ).toBeInTheDocument()
  })

  it('leaves focus where it is when it is already inside the card', () => {
    openProject('project-2')
    const { rerender } = render(<ProjectCase slug="project-2" />)
    const next = screen.getByRole('button', { name: 'next project' })
    next.focus()

    rerender(<ProjectCase slug="project-2" active />)

    expect(next).toHaveFocus()
  })
})
