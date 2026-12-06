import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  bootProgress,
  bootReducer,
  createBootState,
  type BootEvent,
  type BootState,
} from './sequence'
import { useBootSequence } from './useBootSequence'

function run(state: BootState, ...events: BootEvent['type'][]) {
  return events.reduce((current, type) => bootReducer(current, { type }), state)
}

describe('boot sequence state machine', () => {
  it('starts idle at step zero', () => {
    expect(createBootState(3)).toEqual({ phase: 'idle', step: 0, total: 3 })
  })

  it('walks idle → booting → ready → exit', () => {
    const idle = createBootState(2)
    const booting = run(idle, 'start')
    const ready = run(booting, 'advance', 'advance')
    const exit = run(ready, 'exit')

    expect(booting.phase).toBe('booting')
    expect(ready).toEqual({ phase: 'ready', step: 2, total: 2 })
    expect(exit.phase).toBe('exit')
  })

  it('counts steps while booting', () => {
    expect(run(createBootState(3), 'start', 'advance')).toEqual({
      phase: 'booting',
      step: 1,
      total: 3,
    })
  })

  it('is ready at once when there are no steps', () => {
    expect(run(createBootState(0), 'start').phase).toBe('ready')
  })

  it('jumps to ready on finish from idle or booting', () => {
    expect(run(createBootState(3), 'finish')).toEqual({
      phase: 'ready',
      step: 3,
      total: 3,
    })
    expect(run(createBootState(3), 'start', 'finish').phase).toBe('ready')
  })

  it('skips straight to exit from any phase', () => {
    expect(run(createBootState(3), 'exit').phase).toBe('exit')
    expect(run(createBootState(3), 'start', 'exit').phase).toBe('exit')
  })

  it('ignores events that do not fit the phase', () => {
    const idle = createBootState(3)
    const booting = run(idle, 'start')
    const ready = run(booting, 'finish')

    expect(run(idle, 'advance')).toBe(idle)
    expect(run(booting, 'start')).toBe(booting)
    expect(run(ready, 'advance')).toBe(ready)
    expect(run(ready, 'finish')).toBe(ready)
  })

  it('stays in exit whatever comes next', () => {
    const exit = run(createBootState(3), 'exit')

    expect(run(exit, 'start', 'advance', 'finish')).toBe(exit)
  })
})

describe('bootProgress', () => {
  it('is the share of finished steps', () => {
    expect(bootProgress(createBootState(5))).toBe(0)
    expect(
      bootProgress(run(createBootState(5), 'start', 'advance', 'advance')),
    ).toBe(0.4)
    expect(bootProgress(run(createBootState(5), 'finish'))).toBe(1)
  })

  it('is full when there are no steps', () => {
    expect(bootProgress(createBootState(0))).toBe(1)
  })
})

describe('useBootSequence', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('advances one step per duration until ready', () => {
    const durations = [100, 200]
    const { result } = renderHook(() => useBootSequence(durations))

    expect(result.current.state).toMatchObject({ phase: 'booting', step: 0 })

    act(() => vi.advanceTimersByTime(100))
    expect(result.current.state).toMatchObject({ phase: 'booting', step: 1 })

    act(() => vi.advanceTimersByTime(200))
    expect(result.current.state).toMatchObject({ phase: 'ready', step: 2 })
  })

  it('is ready right away when instant', () => {
    const durations = [100, 200]
    const { result } = renderHook(() => useBootSequence(durations, true))

    expect(result.current.state.phase).toBe('ready')
  })
})
