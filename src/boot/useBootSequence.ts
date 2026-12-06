import { useEffect, useReducer } from 'react'
import { bootReducer, createBootState } from './sequence'

export function useBootSequence(durations: number[], instant = false) {
  const [state, dispatch] = useReducer(
    bootReducer,
    durations.length,
    createBootState,
  )

  useEffect(() => {
    dispatch({ type: instant ? 'finish' : 'start' })
  }, [instant])

  useEffect(() => {
    if (state.phase !== 'booting') return

    const timer = window.setTimeout(
      () => dispatch({ type: 'advance' }),
      durations[state.step],
    )
    return () => window.clearTimeout(timer)
  }, [state.phase, state.step, durations])

  return { state, dispatch }
}
