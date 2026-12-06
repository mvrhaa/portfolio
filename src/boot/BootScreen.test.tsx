import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { BootScreen } from './BootScreen'

function renderBoot() {
  const props = { onExit: vi.fn(), onList: vi.fn(), onCv: vi.fn() }
  render(<BootScreen {...props} />)
  return props
}

describe('BootScreen hotkeys', () => {
  it('skips the intro with Esc', () => {
    const { onExit } = renderBoot()

    fireEvent.keyDown(window, { key: 'Escape' })

    expect(onExit).toHaveBeenCalledOnce()
  })

  it('opens the plain list with L', () => {
    const { onList, onExit } = renderBoot()

    fireEvent.keyDown(window, { key: 'l' })

    expect(onList).toHaveBeenCalledOnce()
    expect(onExit).not.toHaveBeenCalled()
  })

  it('downloads the CV with C', () => {
    const { onCv } = renderBoot()

    fireEvent.keyDown(window, { key: 'C' })

    expect(onCv).toHaveBeenCalledOnce()
  })

  it('skips the intro from the Esc hint without booting further', () => {
    const { onExit } = renderBoot()

    fireEvent.click(screen.getByRole('button', { name: /skip intro/ }))

    expect(onExit).toHaveBeenCalledOnce()
  })

  it('links the other hints to the list and the CV file', () => {
    renderBoot()

    expect(screen.getByRole('link', { name: /plain list/ })).toHaveAttribute(
      'href',
      '/list',
    )
    expect(screen.getByRole('link', { name: /download CV/ })).toHaveAttribute(
      'href',
      '/cv.pdf',
    )
  })
})
