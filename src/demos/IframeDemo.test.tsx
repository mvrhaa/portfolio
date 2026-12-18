import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import IframeDemo from './IframeDemo'

function serve(status: number) {
  const fetch = vi.fn(async () => new Response(null, { status }))
  vi.stubGlobal('fetch', fetch)
  return fetch
}

describe('IframeDemo', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('runs the build of the project in a sandboxed iframe', async () => {
    const fetch = serve(200)
    render(
      <IframeDemo
        slug="project-1"
        demo={{ type: 'iframe', src: 'index.html' }}
        active
      />,
    )

    const frame = await screen.findByTitle('live demo of project-1')
    expect(frame).toHaveAttribute('src', '/demos/project-1/index.html')
    // scripts, but no same origin: no storage, cookies or parent page
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts')
    expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer')
    expect(fetch).toHaveBeenCalledWith(
      '/demos/project-1/index.html',
      expect.objectContaining({ method: 'HEAD' }),
    )
  })

  it('says the demo is unavailable when its files are not there', async () => {
    serve(404)
    render(
      <IframeDemo
        slug="project-1"
        demo={{ type: 'iframe', src: 'index.html' }}
        active
      />,
    )

    expect(await screen.findByRole('status')).toHaveTextContent(
      'its files are not on this server',
    )
    expect(screen.queryByTitle('live demo of project-1')).toBeNull()
  })

  it('says so when the server cannot be reached either', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('offline')
      }),
    )
    render(
      <IframeDemo
        slug="project-1"
        demo={{ type: 'iframe', src: 'index.html' }}
        active
      />,
    )

    expect(await screen.findByRole('status')).toHaveTextContent(
      'demo unavailable',
    )
  })
})
