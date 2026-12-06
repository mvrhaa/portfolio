export type BootPhase = 'idle' | 'booting' | 'ready' | 'exit'

export type BootState = {
  phase: BootPhase
  step: number
  total: number
}

export type BootEvent =
  | { type: 'start' }
  | { type: 'advance' }
  | { type: 'finish' }
  | { type: 'exit' }

export function createBootState(total: number): BootState {
  return { phase: 'idle', step: 0, total }
}

export function bootReducer(state: BootState, event: BootEvent): BootState {
  if (state.phase === 'exit') {
    return state
  }

  switch (event.type) {
    case 'start':
      if (state.phase !== 'idle') return state
      if (state.total === 0) return { ...state, phase: 'ready' }
      return { ...state, phase: 'booting', step: 0 }
    case 'advance':
      if (state.phase !== 'booting') return state
      if (state.step + 1 >= state.total) {
        return { ...state, phase: 'ready', step: state.total }
      }
      return { ...state, step: state.step + 1 }
    case 'finish':
      if (state.phase === 'ready') return state
      return { ...state, phase: 'ready', step: state.total }
    case 'exit':
      return { ...state, phase: 'exit' }
  }
}

export function bootProgress(state: BootState): number {
  if (state.total === 0) return 1
  return state.step / state.total
}
