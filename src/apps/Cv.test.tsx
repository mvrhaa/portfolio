import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Desktop } from '@/desktop/Desktop'
import { useWindowStore } from '@/wm/windowStore'
import { Cv } from './Cv'

function serve(status: number, type = 'application/pdf') {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(null, { status, headers: { 'Content-Type': type } }),
    ),
  )
}

describe('Cv', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the pdf with a download and a new tab link', async () => {
    serve(200)
    render(<Cv />)

    expect(await screen.findByTitle('cv.pdf')).toHaveAttribute(
      'src',
      '/cv.pdf#navpanes=0&view=FitH',
    )
    const download = screen.getByRole('link', { name: 'download cv.pdf' })
    expect(download).toHaveAttribute('href', '/cv.pdf')
    expect(download).toHaveAttribute('download', 'ruslan-murha-cv.pdf')
    expect(
      screen.getByRole('link', { name: /open in a new tab/ }),
    ).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('takes the page of the site sent in its place for no cv', async () => {
    serve(200, 'text/html')
    render(<Cv />)

    expect(await screen.findByRole('status')).toHaveTextContent(
      'cv.pdf is not on this server yet',
    )
  })

  it('says so when there is no cv.pdf on the server', async () => {
    serve(404)
    render(<Cv />)

    expect(await screen.findByRole('status')).toHaveTextContent(
      'cv.pdf is not on this server yet',
    )
    expect(screen.queryByTitle('cv.pdf')).toBeNull()
  })
})

describe('the C key', () => {
  beforeEach(() => {
    serve(200)
    useWindowStore.getState().resetWindows()
    useWindowStore.setState({ seeded: true })
  })
  afterEach(() => vi.unstubAllGlobals())

  function cvOpen() {
    return useWindowStore
      .getState()
      .windows.some((window) => window.app === 'cv.pdf')
  }

  it('opens the cv from the desktop', () => {
    render(<Desktop />)

    fireEvent.keyDown(document.body, { key: 'c' })

    expect(cvOpen()).toBe(true)
    // in the start menu and the terminal, not on the icon grid, where the
    // projects window would cover it on a laptop screen
    expect(screen.queryByRole('button', { name: 'Open cv.pdf' })).toBeNull()
  })

  it('types a c in a field instead', () => {
    render(
      <>
        <Desktop />
        <input aria-label="field" />
      </>,
    )

    fireEvent.keyDown(screen.getByLabelText('field'), { key: 'c' })
    fireEvent.keyDown(document.body, { key: 'c', ctrlKey: true })

    expect(cvOpen()).toBe(false)
  })
})
