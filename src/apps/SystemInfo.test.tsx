import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { build, shortCommit } from '@/build'
import { desktopIcons, resolveApp, windowTitle } from './apps'
import { SystemInfo } from './SystemInfo'

describe('SystemInfo', () => {
  it('shows the build, the image and the checks', () => {
    render(<SystemInfo />)

    const list = screen.getByLabelText('how this site is built and checked')
    expect(
      within(list)
        .getAllByRole('term')
        .map((term) => term.textContent),
    ).toEqual([
      'build',
      'hosting',
      'image',
      'every PR',
      'lighthouse',
      'scan it',
    ])
    expect(
      screen.getByText(`${shortCommit} · ${build.builtAt}`),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/^ghcr\.io\/mvrhaa\/portfolio:/),
    ).toBeInTheDocument()
  })

  it('shows the lighthouse budgets of lighthouserc.json', () => {
    render(<SystemInfo />)

    expect(screen.getByText(/performance 90/)).toBeInTheDocument()
    expect(screen.getByText(/accessibility 95/)).toBeInTheDocument()
  })

  it('links the scanners and security.txt', () => {
    render(<SystemInfo />)

    expect(screen.getByRole('link', { name: 'SSL Labs' })).toHaveAttribute(
      'href',
      'https://www.ssllabs.com/ssltest/analyze.html?d=murha.me',
    )
    expect(screen.getByRole('link', { name: 'security.txt' })).toHaveAttribute(
      'href',
      '/.well-known/security.txt',
    )
  })

  it('opens by name but has no desktop icon', () => {
    expect(resolveApp('system')?.id).toBe('system.info')
    expect(desktopIcons.map((app) => app.id)).not.toContain('system.info')
    expect(windowTitle('system.info')).toBe('system.info')
  })
})
