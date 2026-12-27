import { resetReplay, type ReplayState, type ReduceViewer, type ViewerState } from '../../shared/replay'
import type { RunRecord, StepRecord } from '../../shared/run'

function findStep(run: RunRecord, id: number | null): StepRecord | null {
  if (id === null) return null
  return run.steps.find(step => step.id === id) ?? null
}

function selectedStep(run: RunRecord, state: ViewerState): StepRecord | null {
  if (state.tab === 'Evidence') return findStep(run, state.evidenceStepId)
  if (state.tab === 'Failed Attempts') return findStep(run, state.failedStepId)
  return null
}

function firstFailedStepId(run: RunRecord): number | null {
  return run.steps.find(step => step.kind === 'failed')?.id ?? null
}

function pauseIfPlaying(replay: ReplayState): ReplayState {
  return replay.phase === 'playing' ? { phase: 'paused', index: replay.index } : replay
}

function clearPlayback(state: ViewerState): Pick<ViewerState, 'replay' | 'exploration' | 'enlarged'> {
  return {
    replay: { phase: 'initial' },
    exploration: null,
    enlarged: false
  }
}

export const reduceViewer: ReduceViewer = (run, state, action) => {
  switch (action.type) {
    case 'toggle':
      if (state.open) {
        return {
          ...state,
          open: false,
          enlarged: false,
          followed: null,
          replay: pauseIfPlaying(state.replay)
        }
      }
      return { ...state, open: true, followed: null }

    case 'select-tab': {
      if (action.tab === state.tab) return state
      const base: ViewerState = {
        ...state,
        tab: action.tab,
        followed: null,
        ...clearPlayback(state)
      }
      if (action.tab === 'Failed Attempts') {
        return { ...base, failedStepId: firstFailedStepId(run) }
      }
      return base
    }

    case 'select-step': {
      if (state.tab === 'Evidence') {
        if (!run.evidence.some(entry => entry.stepId === action.stepId)) return state
        return {
          ...state,
          evidenceStepId: action.stepId,
          replay: { phase: 'initial' },
          exploration: null
        }
      }
      if (state.tab === 'Failed Attempts') {
        const step = findStep(run, action.stepId)
        if (!step || step.kind !== 'failed') return state
        return {
          ...state,
          failedStepId: action.stepId,
          replay: { phase: 'initial' },
          exploration: null
        }
      }
      return state
    }

    case 'follow': {
      const next: ViewerState = {
        ...state,
        open: true,
        tab: action.tab,
        ...clearPlayback(state),
        followed: { tab: action.tab, stepId: action.stepId }
      }
      if (action.tab === 'Evidence') {
        const valid = run.evidence.some(entry => entry.stepId === action.stepId)
        return valid ? { ...next, evidenceStepId: action.stepId } : next
      }
      const expanded = new Set(state.expandedSteps)
      expanded.add(action.stepId)
      return { ...next, expandedSteps: expanded }
    }

    case 'toggle-row': {
      const expanded = new Set(state.expandedSteps)
      if (expanded.has(action.stepId)) expanded.delete(action.stepId)
      else expanded.add(action.stepId)
      return { ...state, expandedSteps: expanded, followed: null }
    }

    case 'play': {
      const step = selectedStep(run, state)
      if (!step || step.actions.length === 0) return state
      if (state.replay.phase === 'playing') return state
      if (state.replay.phase === 'paused') {
        return { ...state, replay: { phase: 'playing', index: state.replay.index } }
      }
      return { ...state, replay: { phase: 'playing', index: 0 } }
    }

    case 'pause': {
      if (state.replay.phase !== 'playing') return state
      return { ...state, replay: { phase: 'paused', index: state.replay.index } }
    }

    case 'previous': {
      const step = selectedStep(run, state)
      if (!step || step.actions.length === 0) return state
      const last = step.actions.length - 1
      if (state.replay.phase === 'initial') {
        const index = Math.max(0, last - 1)
        return { ...state, replay: { phase: 'paused', index } }
      }
      const index = Math.max(0, state.replay.index - 1)
      return { ...state, replay: { phase: 'paused', index } }
    }

    case 'next': {
      const step = selectedStep(run, state)
      if (!step || step.actions.length === 0) return state
      const last = step.actions.length - 1
      if (state.replay.phase === 'initial') {
        return {
          ...state,
          replay: { phase: last === 0 ? 'finished' : 'paused', index: 0 }
        }
      }
      const index = Math.min(last, state.replay.index + 1)
      return {
        ...state,
        replay: { phase: index >= last ? 'finished' : 'paused', index }
      }
    }

    case 'tick': {
      const step = selectedStep(run, state)
      if (!step || step.actions.length === 0) return state
      if (state.replay.phase !== 'playing') return state
      const last = step.actions.length - 1
      if (state.replay.index >= last) {
        return { ...state, replay: { phase: 'finished', index: last } }
      }
      const nextIndex = state.replay.index + 1
      return {
        ...state,
        replay: { phase: nextIndex >= last ? 'finished' : 'playing', index: nextIndex }
      }
    }

    case 'explore': {
      const exploration = { ...state.exploration, [action.control]: action.value }
      return {
        ...state,
        replay: pauseIfPlaying(state.replay),
        exploration
      }
    }

    case 'reset': {
      if (state.tab === 'All Steps') {
        return { ...state, exploration: null }
      }
      return {
        ...state,
        exploration: null,
        replay: resetReplay(state.tab, state.replay)
      }
    }

    case 'enlarge': {
      if (state.tab === 'All Steps') return state
      return { ...state, enlarged: true }
    }

    case 'shrink':
      return { ...state, enlarged: false }
  }
}
