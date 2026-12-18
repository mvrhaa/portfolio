import { fireEvent, render, screen } from '@testing-library/react'
import { Suspense } from 'react'
import { describe, expect, it } from 'vitest'
import ComponentDemo from './ComponentDemo'
import { demoComponents, type ComponentDemoProps } from './demoComponents'

function Counter({ active }: ComponentDemoProps) {
  return <p>counter {active ? 'in front' : 'behind'}</p>
}

const components = demoComponents({
  './components/counter.tsx': async () => ({ default: Counter }),
})

describe('ComponentDemo', () => {
  it('runs the component named by entry', async () => {
    render(
      <Suspense fallback={null}>
        <ComponentDemo
          slug="project-6"
          demo={{ type: 'component', entry: 'counter' }}
          active
          from={components}
        />
      </Suspense>,
    )

    expect(await screen.findByText('counter in front')).toBeInTheDocument()
  })

  it('says the demo is unavailable without its component', () => {
    render(
      <ComponentDemo
        slug="project-6"
        demo={{ type: 'component', entry: 'nothing-here' }}
        active
        from={components}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('demo unavailable')
  })

  it('runs the example in src/demos/components', async () => {
    render(
      <Suspense fallback={null}>
        <ComponentDemo
          slug="project-6"
          demo={{ type: 'component', entry: 'password-strength' }}
          active
        />
      </Suspense>,
    )

    const input = await screen.findByLabelText('try a password')
    fireEvent.change(input, { target: { value: 'qwerty' } })
    expect(screen.getByRole('meter')).toHaveAttribute(
      'aria-valuetext',
      'very weak',
    )
    expect(screen.getByText(/tried first/)).toBeInTheDocument()
  })
})
