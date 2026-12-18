import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '@/App'
import { notFoundPage } from '@/prerender'

describe('the 404 page', () => {
  it('is what an address the site does not have shows', () => {
    window.history.replaceState(null, '', '/admin')
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Bad command or file name' }),
    ).toBeInTheDocument()
    expect(screen.getByText('/admin')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /see every project/ }),
    ).toHaveAttribute('href', '/list')
    expect(
      screen.getByRole('link', { name: /open the desktop/ }),
    ).toHaveAttribute('href', '/')
    expect(document.title).toBe('404 · murha.me')
  })

  it('is built as 404.html for the server', () => {
    const page = notFoundPage()

    expect(page.title).toBe('404 · murha.me')
    expect(page.body).toContain('Bad command or file name')
  })
})
