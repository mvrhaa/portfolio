import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import VideoDemo from './VideoDemo'

const demo = { type: 'video', src: 'demo.webm', poster: 'poster.webp' } as const

function video() {
  return screen.getByLabelText('recording of project-4') as HTMLVideoElement
}

describe('VideoDemo', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, 'matchMedia')
  })

  it('plays the recording muted, on a loop, with its poster', () => {
    render(<VideoDemo slug="project-4" demo={demo} active />)

    expect(video()).toHaveAttribute('src', '/demos/project-4/demo.webm')
    expect(video()).toHaveAttribute('poster', '/demos/project-4/poster.webp')
    expect(video().muted).toBe(true)
    expect(video().loop).toBe(true)
    expect(video().autoplay).toBe(true)
    expect(video()).toHaveAttribute('controls')
  })

  it('waits for a click when motion is reduced', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        addEventListener() {},
        removeEventListener() {},
      }),
    })

    render(<VideoDemo slug="project-4" demo={demo} active />)

    expect(video().autoplay).toBe(false)
  })

  it('says the demo is unavailable when the video does not load', () => {
    render(<VideoDemo slug="project-4" demo={demo} active />)

    fireEvent.error(video())

    expect(screen.getByRole('status')).toHaveTextContent(
      'its files are not on this server',
    )
  })
})
