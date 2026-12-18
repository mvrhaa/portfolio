import { render, screen } from '@testing-library/react'
import { lazy } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DemoHost } from './DemoHost'
import type { DemoProps, Players } from './types'

function Echo({ slug, demo, active }: DemoProps<'iframe'>) {
  return (
    <p>
      {slug} plays {demo.src} {active ? 'in front' : 'behind'}
    </p>
  )
}

function Crash(): never {
  throw new Error('boom')
}

const echo: Players = {
  iframe: lazy(async () => ({ default: Echo })),
}

describe('DemoHost', () => {
  afterEach(() => vi.restoreAllMocks())

  it('loads the player for the kind of demo and hands it the demo', async () => {
    render(
      <DemoHost
        slug="project-1"
        demo={{ type: 'iframe', src: 'index.html' }}
        active
        with={echo}
      />,
    )

    expect(screen.getByText('starting the demo…')).toBeInTheDocument()
    expect(
      await screen.findByText('project-1 plays index.html in front'),
    ).toBeInTheDocument()
  })

  it('says there is no demo for a project without one', () => {
    render(<DemoHost slug="project-1" demo={{ type: 'none' }} with={echo} />)

    expect(screen.getByRole('status')).toHaveTextContent('demo unavailable')
    expect(screen.getByRole('status')).toHaveTextContent(
      'this project has no live demo',
    )
  })

  it('says so for a kind of demo it has no player for', () => {
    render(
      <DemoHost
        slug="project-1"
        demo={{ type: 'video', src: 'demo.webm' }}
        with={echo}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'this kind of demo cannot run here',
    )
  })

  it('catches a demo that throws instead of breaking the desktop', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const crashing: Players = {
      iframe: lazy(async () => ({ default: Crash })),
    }

    render(
      <DemoHost
        slug="project-1"
        demo={{ type: 'iframe', src: 'index.html' }}
        with={crashing}
      />,
    )

    expect(await screen.findByRole('status')).toHaveTextContent(
      'the demo stopped with an error',
    )
  })
})
