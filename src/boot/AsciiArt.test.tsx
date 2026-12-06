import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AsciiArt } from './AsciiArt'
import { maskRuns } from './maskRuns'

describe('maskRuns', () => {
  it('groups characters by their mask color', () => {
    expect(maskRuns('ab-cd', '..rr ')).toEqual([
      { text: 'ab', tone: 'fg' },
      { text: '-c', tone: 'red' },
      { text: 'd', tone: undefined },
    ])
  })

  it('leaves a line without a mask uncolored', () => {
    expect(maskRuns('abc')).toEqual([{ text: 'abc', tone: undefined }])
  })

  it('knows the dim color', () => {
    expect(maskRuns('v', 'd')).toEqual([{ text: 'v', tone: 'dim' }])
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

  it('wraps colored runs in their own spans', () => {
    const { container } = render(
      <AsciiArt lines={['ab-cd']} mask={['  r  ']} />,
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
