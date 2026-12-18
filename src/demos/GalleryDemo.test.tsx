import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { galleryPictures } from './gallery'
import GalleryDemo from './GalleryDemo'
import type { DemoProps } from './types'

const urls = {
  '01.webp': '/assets/01.webp',
  '02.webp': '/assets/02.webp',
  '03.png': '/assets/03.png',
}

const demo: DemoProps<'gallery'>['demo'] = {
  type: 'gallery',
  images: [
    { file: '01.webp', caption: 'the dashboard' },
    '02.webp',
    { file: '03.png', caption: 'the report' },
  ],
}

function picture() {
  return screen.getByRole('img')
}

describe('galleryPictures', () => {
  it('keeps the order of project.json and skips missing files', () => {
    expect(
      galleryPictures(['02.webp', { file: 'gone.webp' }, '01.webp'], urls),
    ).toEqual([
      { url: '/assets/02.webp', caption: undefined },
      { url: '/assets/01.webp', caption: undefined },
    ])
  })
})

describe('GalleryDemo', () => {
  it('shows the first picture with its caption', () => {
    render(<GalleryDemo slug="project-5" demo={demo} active urls={urls} />)

    expect(picture()).toHaveAttribute('src', '/assets/01.webp')
    expect(picture()).toHaveAccessibleName('the dashboard')
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })

  it('flips with the buttons, round from the last to the first', () => {
    render(<GalleryDemo slug="project-5" demo={demo} active urls={urls} />)

    fireEvent.click(screen.getByRole('button', { name: 'previous picture' }))
    expect(picture()).toHaveAccessibleName('the report')

    fireEvent.click(screen.getByRole('button', { name: 'next picture' }))
    fireEvent.click(screen.getByRole('button', { name: 'next picture' }))
    // no caption: it is named by its place
    expect(picture()).toHaveAccessibleName('screenshot 2, project-5')
    expect(screen.getByText('screenshot 2')).toBeInTheDocument()
  })

  it('flips with the arrows only while its window is in front', () => {
    const { rerender } = render(
      <GalleryDemo slug="project-5" demo={demo} active urls={urls} />,
    )

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('2 / 3')).toBeInTheDocument()

    rerender(
      <GalleryDemo slug="project-5" demo={demo} active={false} urls={urls} />,
    )
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
  })

  it('says the demo is unavailable when none of the pictures are there', () => {
    render(<GalleryDemo slug="project-5" demo={demo} active urls={{}} />)

    expect(screen.getByRole('status')).toHaveTextContent('demo unavailable')
  })
})
