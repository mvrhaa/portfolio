import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('starts on the boot screen with the emblem', () => {
    render(<App />)

    expect(
      screen.getByRole('img', { name: 'Three sharks circling' }),
    ).toBeInTheDocument()
  })

  it('names the page with the wordmark heading', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'name.surname' }),
    ).toBeInTheDocument()
  })
})
