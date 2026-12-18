import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { projects } from '@/content/registry'
import { useWindowStore } from '@/wm/windowStore'
import { openProject } from './openProject'
import { Projects } from './Projects'

function rows() {
  return within(screen.getByRole('grid', { name: 'projects' }))
    .getAllByRole('row')
    .slice(1)
}

function rowOf(slug: string) {
  return rows()[projects.findIndex((project) => project.slug === slug)]
}

function selectedRow() {
  return rows().find((row) => row.getAttribute('aria-selected') === 'true')
}

function openCards() {
  return useWindowStore
    .getState()
    .windows.filter((window) => window.app === 'project')
}

describe('Projects', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  it('lists every project with its type and year, in order', () => {
    render(<Projects />)

    expect(rows()).toHaveLength(projects.length)
    expect(rows().map((row) => row.textContent)).toEqual(
      projects.map((project) =>
        project.status === 'in-progress'
          ? `${project.slug}/in progress—`
          : `${project.slug}/${project.tags[0]}${project.year}`,
      ),
    )
  })

  it('greys out a project in progress, with no type or year yet', () => {
    render(<Projects />)

    const row = rows()[projects.findIndex((p) => p.slug === 'murha-me')]
    expect(row).toHaveAttribute('data-status', 'in-progress')
    expect(
      [...row.querySelectorAll('td')].map((cell) => cell.textContent),
    ).toEqual(['murha-me/', 'in progress', '—'])
  })

  it('has name, type and year columns', () => {
    render(<Projects />)

    expect(
      screen.getAllByRole('columnheader').map((cell) => cell.textContent),
    ).toEqual(['name', 'type', 'year'])
  })

  it('starts on the first project', () => {
    render(<Projects />)

    expect(selectedRow()).toBe(rows()[0])
    expect(screen.getByRole('grid')).toHaveAttribute(
      'aria-activedescendant',
      rows()[0].id,
    )
  })

  it('moves the selection with the arrows, Home and End', () => {
    render(<Projects />)
    const grid = screen.getByRole('grid')

    fireEvent.keyDown(grid, { key: 'ArrowDown' })
    fireEvent.keyDown(grid, { key: 'ArrowDown' })
    expect(selectedRow()).toBe(rows()[2])

    fireEvent.keyDown(grid, { key: 'ArrowUp' })
    expect(selectedRow()).toBe(rows()[1])

    fireEvent.keyDown(grid, { key: 'End' })
    expect(selectedRow()).toBe(rows().at(-1))
    fireEvent.keyDown(grid, { key: 'ArrowDown' })
    expect(selectedRow()).toBe(rows().at(-1))

    fireEvent.keyDown(grid, { key: 'Home' })
    fireEvent.keyDown(grid, { key: 'ArrowUp' })
    expect(selectedRow()).toBe(rows()[0])
  })

  it('selects a row with one click and opens nothing', () => {
    render(<Projects />)

    fireEvent.click(rows()[3])

    expect(selectedRow()).toBe(rows()[3])
    expect(openCards()).toHaveLength(0)
  })

  it('opens the selected project with Enter', () => {
    render(<Projects />)
    const grid = screen.getByRole('grid')

    fireEvent.keyDown(grid, { key: 'ArrowDown' })
    fireEvent.keyDown(grid, { key: 'Enter' })

    expect(openCards()).toEqual([
      expect.objectContaining({ props: { slug: projects[1].slug } }),
    ])
  })

  it('opens a project with a double click, next to the explorer', () => {
    const frame = { x: 20, y: 100, width: 300, height: 400 }
    render(<Projects frame={frame} />)

    fireEvent.doubleClick(rows()[2])

    expect(openCards()).toEqual([
      expect.objectContaining({
        props: { slug: projects[2].slug },
        x: frame.x + frame.width + 16,
      }),
    ])
  })

  it('switches the one open card to another project', () => {
    render(<Projects />)

    fireEvent.doubleClick(rows()[0])
    fireEvent.doubleClick(rows()[1])

    expect(openCards()).toEqual([
      expect.objectContaining({ props: { slug: projects[1].slug } }),
    ])
  })

  it('takes the keyboard when its window comes to the front', () => {
    const { rerender } = render(<Projects />)
    expect(screen.getByRole('grid')).not.toHaveFocus()

    rerender(<Projects active />)

    expect(screen.getByRole('grid')).toHaveFocus()
  })

  it('starts on the project the card shows', () => {
    openProject('phantasm')
    render(<Projects />)

    expect(selectedRow()).toBe(rowOf('phantasm'))
  })

  it('follows the card when it switches to another project', () => {
    render(<Projects />)

    act(() => {
      openProject('broken-link-checker')
    })
    expect(selectedRow()).toBe(rowOf('broken-link-checker'))

    act(() => {
      openProject('minibank')
    })
    expect(selectedRow()).toBe(rowOf('minibank'))
  })

  it('keeps its own selection when the card closes', () => {
    render(<Projects />)
    act(() => {
      openProject(projects[2].slug)
    })
    fireEvent.keyDown(screen.getByRole('grid'), { key: 'ArrowDown' })

    act(() => {
      const card = useWindowStore
        .getState()
        .windows.find((window) => window.app === 'project')!
      useWindowStore.getState().closeWindow(card.id)
    })
    // the row after it, whatever content/ holds
    expect(selectedRow()).toBe(rowOf(projects[3].slug))
  })
})
