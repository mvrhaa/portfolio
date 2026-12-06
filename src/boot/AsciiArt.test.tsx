import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AsciiArt } from './AsciiArt'
import { splitLine } from './splitLine'

describe('splitLine', () => {
  it('cuts a line into plain and red segments', () => {
    expect(splitLine('ab-cd-ef', [[0, 2, 3]])).toEqual([
      { text: 'ab', red: false },
      { text: '-', red: true },
      { text: 'cd-ef', red: false },
    ])
  })

  it('keeps a line without runs whole', () => {
    expect(splitLine('abc', [])).toEqual([{ text: 'abc', red: false }])
  })
})

describe('AsciiArt', () => {
  it('is an image with a name when it has a label', () => {
    render(<AsciiArt lines={['/\\', '\\/']} label="sharks" />)

    expect(screen.getByRole('img', { name: 'sharks' })).toBeInTheDocument()
  })

  it('is hidden from assistive tech without a label', () => {
    const { container } = render(<AsciiArt lines={['/\\']} />)

    expect(container.querySelector('pre')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
  })

  it('wraps red runs in their own spans', () => {
    const { container } = render(
      <AsciiArt lines={['ab-cd']} redRuns={[[0, 2, 3]]} />,
    )

    const red = container.querySelectorAll('pre span span')
    expect(red).toHaveLength(1)
    expect(red[0]).toHaveTextContent('-')
  })

  it('numbers the rows for the reveal animation', () => {
    const { container } = render(
      <AsciiArt lines={['a', 'b']} revealMs={1200} />,
    )

    const pre = container.querySelector('pre')
    expect(pre?.style.getPropertyValue('--reveal-step')).toBe('600ms')
    expect(
      (
        container.querySelectorAll('pre > span')[1] as HTMLElement
      ).style.getPropertyValue('--row'),
    ).toBe('1')
  })
})
