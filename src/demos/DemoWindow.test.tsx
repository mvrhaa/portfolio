import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DemoWindow from './DemoWindow'

describe('DemoWindow', () => {
  it('says so for a project that does not exist', () => {
    render(<DemoWindow slug="project-99" />)

    expect(screen.getByText(/no such project: project-99/)).toBeInTheDocument()
  })

  it('says there is no demo for a project without one', () => {
    render(<DemoWindow slug="murha-me" />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'this project has no live demo',
    )
  })

  it('starts the demo of the project', async () => {
    render(<DemoWindow slug="lod-qaoa" active />)

    expect(
      await screen.findByLabelText('recording of lod-qaoa'),
    ).toBeInTheDocument()
  })
})
