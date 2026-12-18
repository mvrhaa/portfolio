import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TerminalDemo from './TerminalDemo'

const recording = [
  '{"version": 2, "width": 40, "height": 10}',
  '[0.1, "o", "$ project-3 scan\\r\\n"]',
  '[0.5, "o", "\\u001b[31m2 issues\\u001b[0m\\r\\n"]',
].join('\n')

const demo = { type: 'terminal', src: 'demo.cast' } as const

function serve(status: number, body = recording) {
  const fetch = vi.fn(
    async () => new Response(status === 200 ? body : null, { status }),
  )
  vi.stubGlobal('fetch', fetch)
  return fetch
}

function reduceMotion() {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener() {},
      removeEventListener() {},
    }),
  })
}

describe('TerminalDemo', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(window, 'matchMedia')
  })

  it('loads the recording of the project and starts playing it', async () => {
    const fetch = serve(200)
    render(<TerminalDemo slug="project-3" demo={demo} active />)

    expect(
      await screen.findByLabelText('recorded terminal session'),
    ).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(
      '/demos/project-3/demo.cast',
      expect.anything(),
    )
    expect(screen.getByRole('button', { name: 'pause' })).toBeInTheDocument()
    expect(screen.getByText('0:00 / 0:00')).toBeInTheDocument()
  })

  it('pauses and plays on', async () => {
    serve(200)
    render(<TerminalDemo slug="project-3" demo={demo} active />)

    fireEvent.click(await screen.findByRole('button', { name: 'pause' }))
    expect(screen.getByRole('button', { name: 'play' })).toBeInTheDocument()
  })

  it('shows the whole session at once when motion is reduced', async () => {
    reduceMotion()
    serve(200)
    render(<TerminalDemo slug="project-3" demo={demo} active />)

    const output = await screen.findByLabelText('recorded terminal session')
    expect(output).toHaveTextContent('$ project-3 scan')
    expect(screen.getByText('2 issues')).toHaveClass(/accent/)
    expect(screen.getByRole('button', { name: 'replay' })).toBeInTheDocument()
  })

  it('says the demo is unavailable without its recording', async () => {
    serve(404)
    render(<TerminalDemo slug="project-3" demo={demo} active />)

    expect(await screen.findByRole('status')).toHaveTextContent(
      'its files are not on this server',
    )
  })

  it('says so when the recording cannot be read', async () => {
    serve(200, 'not a recording')
    render(<TerminalDemo slug="project-3" demo={demo} active />)

    expect(await screen.findByRole('status')).toHaveTextContent(
      'the recording could not be read',
    )
  })
})
