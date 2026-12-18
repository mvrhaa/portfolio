import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWindowStore } from '@/wm/windowStore'
import { Terminal } from './Terminal'

const input = () => screen.getByRole('textbox', { name: 'terminal command' })
const log = () => screen.getByRole('log')

function type(command: string) {
  fireEvent.change(input(), { target: { value: command } })
  fireEvent.keyDown(input(), { key: 'Enter' })
}

function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

/** a terminal that has finished typing its whoami */
function renderReady() {
  const id = useWindowStore.getState().openWindow('terminal')
  render(<Terminal windowId={id} active />)
  fireEvent.keyDown(input(), { key: ' ' })
  return id
}

describe('Terminal', () => {
  beforeEach(() => {
    useWindowStore.getState().resetWindows()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('types whoami | neofetch by itself and shows the system card', () => {
    vi.useFakeTimers()
    render(<Terminal windowId="terminal-1" active />)

    expect(log()).toBeEmptyDOMElement()
    expect(input()).toHaveValue('')
    expect(input()).toHaveAttribute('readonly')

    tick(450)
    tick(60)
    tick(60)
    expect(input()).toHaveValue('who')

    for (let step = 0; step < 20; step++) tick(300)
    expect(input()).toHaveValue('')
    expect(input()).not.toHaveAttribute('readonly')
    expect(log()).toHaveTextContent('guest@murha.me:~$ whoami | neofetch')
    expect(
      screen.getByRole('img', { name: 'Minotaur logo' }),
    ).toBeInTheDocument()
    expect(log()).toHaveTextContent("type 'help' to see what you can do")
  })

  it('skips the typing on any key', () => {
    render(<Terminal windowId="terminal-1" active />)

    fireEvent.keyDown(input(), { key: 'Shift' })
    expect(log()).toBeEmptyDOMElement()

    fireEvent.keyDown(input(), { key: 'a' })
    expect(log()).toHaveTextContent('whoami')
    expect(input()).toHaveValue('')
  })

  it('focuses the prompt when its window is active', () => {
    renderReady()

    expect(input()).toHaveFocus()
  })

  it('runs a command and prints the result under the prompt', () => {
    renderReady()

    type('ls')

    expect(log()).toHaveTextContent('guest@murha.me:~$ ls')
    expect(log()).toHaveTextContent('projects/ experience/ about.txt')
    expect(input()).toHaveValue('')
  })

  it('opens and kills windows on the desktop', () => {
    renderReady()

    type('open about.txt')
    expect(useWindowStore.getState().windows.map((w) => w.app)).toEqual([
      'terminal',
      'about.txt',
    ])

    type('ps')
    expect(log()).toHaveTextContent('1 open terminal')
    expect(log()).toHaveTextContent('2 active about.txt')

    type('kill 2')
    expect(useWindowStore.getState().windows.map((w) => w.app)).toEqual([
      'terminal',
    ])
  })

  it('closes its own window on exit', () => {
    renderReady()

    type('exit')

    expect(useWindowStore.getState().windows).toEqual([])
  })

  it('keeps the whoami it typed in the history and reruns with !n', () => {
    renderReady()

    type('ls')
    type('history')
    expect(log()).toHaveTextContent('1 whoami | neofetch 2 ls 3 history')

    type('!2')
    // the line !2 stands for, printed before its output
    const shown = screen.getAllByText('ls', { selector: 'p' }).at(-1)!
    expect(shown.previousElementSibling).toHaveTextContent(
      'guest@murha.me:~$ !2',
    )
    expect(shown.nextElementSibling).toHaveTextContent('projects/')
  })

  it('goes through history with the arrow keys', () => {
    renderReady()

    type('ps')
    fireEvent.keyDown(input(), { key: 'ArrowUp' })
    expect(input()).toHaveValue('ps')
    fireEvent.keyDown(input(), { key: 'ArrowUp' })
    expect(input()).toHaveValue('whoami | neofetch')
    fireEvent.keyDown(input(), { key: 'ArrowDown' })
    fireEvent.keyDown(input(), { key: 'ArrowDown' })
    expect(input()).toHaveValue('')
  })

  it('completes with Tab and lists the choices', () => {
    renderReady()

    fireEvent.change(input(), { target: { value: 'c' } })
    fireEvent.keyDown(input(), { key: 'Tab' })

    expect(input()).toHaveValue('c')
    expect(log()).toHaveTextContent('cat contact cv clear')

    fireEvent.change(input(), { target: { value: 'kill te' } })
    fireEvent.keyDown(input(), { key: 'Tab' })
    expect(input()).toHaveValue('kill terminal ')
  })

  it('lets Tab leave when there is nothing to complete', () => {
    renderReady()

    // fireEvent returns false when the handler stopped the browser's default
    expect(fireEvent.keyDown(input(), { key: 'Tab' })).toBe(true)

    fireEvent.change(input(), { target: { value: 'c' } })
    expect(fireEvent.keyDown(input(), { key: 'Tab', shiftKey: true })).toBe(
      true,
    )
    expect(fireEvent.keyDown(input(), { key: 'Tab' })).toBe(false)
  })

  it('clears the screen', () => {
    renderReady()

    type('clear')

    expect(log()).toBeEmptyDOMElement()
  })

  it('opens a project card by its folder name', () => {
    renderReady()

    type('open curvelq')

    expect(
      useWindowStore
        .getState()
        .windows.find((window) => window.app === 'project'),
    ).toEqual(expect.objectContaining({ props: { slug: 'curvelq' } }))
  })
})
