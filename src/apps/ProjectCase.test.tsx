import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { projects } from '@/content/registry'
import { hasStats } from '@/content/stats'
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

// three projects in a row, whatever content/ holds
const [first, second, third] = projects

describe('neighbourSlug', () => {
  it('steps through the projects in their order', () => {
    expect(neighbourSlug(second.slug, 1)).toBe(third.slug)
    expect(neighbourSlug(second.slug, -1)).toBe(first.slug)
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
    render(<ProjectCase slug="minibank" />)

    expect(
      screen.getByRole('heading', { name: 'minibank' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/^A banking REST API/)).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'cover of minibank' }),
    ).toHaveAttribute(
      'src',
      expect.stringContaining('/content/projects/minibank/cover.webp'),
    )
  })

  it('lists the role, the stack and the year', () => {
    render(<ProjectCase slug="broken-link-checker" />)

    const facts = screen
      .getAllByRole('term')
      .map((term) => [term.textContent, term.nextSibling?.textContent])
    expect(facts).toEqual([
      ['role', 'Design and code'],
      ['stack', 'Java 17 · java.net.http · jsoup · Maven · JUnit 5'],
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
    window.history.replaceState(null, '', '/p/curvelq')
    render(<Desktop />)

    expect(
      screen.getByRole('dialog', { name: 'curvelq — case' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'curvelq — case' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'curvelq' })).toBeInTheDocument()
  })

  it('flips to the next and the previous project with its buttons', () => {
    window.history.replaceState(null, '', `/p/${second.slug}`)
    render(<Desktop />)

    expect(screen.getByText(`2 / ${projects.length}`)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'next project' }))
    expect(cardSlug()).toBe(third.slug)
    expect(
      screen.getByRole('heading', { name: third.title }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'previous project' }))
    fireEvent.click(screen.getByRole('button', { name: 'previous project' }))
    expect(cardSlug()).toBe(first.slug)
  })

  it('flips with ← and → while it is the front window', () => {
    openProject(second.slug)
    render(<ProjectCase slug={second.slug} active />)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(cardSlug()).toBe(third.slug)

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(cardSlug()).toBe(first.slug)
  })

  it('leaves the arrows alone behind another window or in a field', () => {
    openProject('minibank')
    const { rerender } = render(<ProjectCase slug="minibank" />)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(cardSlug()).toBe('minibank')

    rerender(
      <>
        <ProjectCase slug="minibank" active />
        <input aria-label="field" />
      </>,
    )
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'field' }), {
      key: 'ArrowRight',
    })
    expect(cardSlug()).toBe('minibank')
  })

  it('opens the full case from case.md in a maximized window', async () => {
    window.history.replaceState(null, '', '/p/minibank')
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'open full case' }))

    expect(
      await screen.findByRole('heading', { level: 4, name: 'Problem' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('minibank')).toHaveLength(1)
    expect(card()).toEqual(
      expect.objectContaining({
        maximized: true,
        props: { slug: 'minibank', full: true },
      }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'back to card' }))
    expect(
      screen.queryByRole('heading', { name: 'Problem' }),
    ).not.toBeInTheDocument()
    expect(card()).toEqual(
      expect.objectContaining({
        maximized: false,
        props: { slug: 'minibank' },
      }),
    )
  })

  it('stays in the full case while flipping through projects', () => {
    window.history.replaceState(null, '', `/p/${second.slug}`)
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'open full case' }))
    fireEvent.click(screen.getByRole('button', { name: 'next project' }))

    expect(card()).toEqual(
      expect.objectContaining({
        maximized: true,
        props: { slug: third.slug, full: true },
      }),
    )
    expect(
      screen.getByRole('button', { name: 'back to card' }),
    ).toBeInTheDocument()
  })

  it('links to the live project and its repo in a new tab', () => {
    render(<ProjectCase slug="murha-me" />)

    for (const [name, href] of [
      ['live', 'https://murha.me/'],
      ['repo', 'https://github.com/mvrhaa/portfolio'],
    ]) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('shows no live link for a project that has none', () => {
    render(<ProjectCase slug="minibank" />)

    expect(screen.queryByRole('link', { name: 'live' })).toBeNull()
    expect(screen.getByRole('link', { name: 'repo' })).toBeInTheDocument()
  })

  it('marks a project in progress next to its title', () => {
    const { unmount } = render(<ProjectCase slug="murha-me" />)
    expect(screen.getByText('in progress')).toBeInTheDocument()
    unmount()

    render(<ProjectCase slug="minibank" />)
    expect(screen.queryByText('in progress')).not.toBeInTheDocument()
  })

  it('takes the keyboard from the explorer it was opened from', () => {
    useWindowStore.getState().openWindow('projects')
    render(<Desktop />)
    const grid = screen.getByRole('grid', { name: 'projects' })
    expect(grid).toHaveFocus()

    fireEvent.keyDown(grid, { key: 'Enter' })

    const card = screen.getByRole('dialog', {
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
    for (const project of projects) {
      const { unmount } = render(<ProjectCase slug={project.slug} />)
      expect(
        screen.queryByRole('button', { name: 'statistics' }) !== null,
      ).toBe(hasStats(project.slug))
      unmount()
    }

    const { rerender } = render(<ProjectCase slug="minibank" />)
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
    const stats = screen.getByRole('dialog', {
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

    rerender(<ProjectCase slug="lod-qaoa" />)
    fireEvent.click(screen.getByRole('button', { name: 'run demo' }))

    expect(useWindowStore.getState().windows).toEqual([
      expect.objectContaining({ app: 'demo', props: { slug: 'lod-qaoa' } }),
    ])
  })

  it('runs the demo in a window titled after the project', async () => {
    window.history.replaceState(null, '', '/p/lod-qaoa')
    render(<Desktop />)

    fireEvent.click(screen.getByRole('button', { name: 'run demo' }))

    const demo = screen.getByRole('dialog', { name: 'lod-qaoa — demo' })
    expect(
      await within(demo).findByLabelText('recording of lod-qaoa'),
    ).toBeInTheDocument()
  })

  it('leaves focus where it is when it is already inside the card', () => {
    openProject('minibank')
    const { rerender } = render(<ProjectCase slug="minibank" />)
    const next = screen.getByRole('button', { name: 'next project' })
    next.focus()

    rerender(<ProjectCase slug="minibank" active />)

    expect(next).toHaveFocus()
  })
})
