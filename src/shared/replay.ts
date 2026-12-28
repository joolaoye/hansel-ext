import type { ActionFrame, Citation, Controls, RunRecord, StepRecord } from './run'
import type { Tab } from './study'

export type ReplayState =
  | { readonly phase: 'initial' }
  | { readonly phase: 'playing' | 'paused' | 'finished'; readonly index: number }

export interface ViewerState {
  readonly open: boolean
  readonly tab: Tab
  readonly evidenceStepId: number
  readonly failedStepId: number | null
  readonly expandedSteps: ReadonlySet<number>
  /** The page is in the side panel instead of the card. It stays there from step to step. */
  readonly panel: boolean
  readonly replay: ReplayState
  // Discardable local values, never merged into a captured page.
  readonly exploration: Controls | null
  // The last followed link, a new object each time so repeating one scrolls and
  // focuses again. Cleared once the person opens, closes or switches views.
  readonly followed: Citation | null
}

export type ViewerAction =
  | { readonly type: 'toggle' }
  | { readonly type: 'select-tab'; readonly tab: Tab }
  /** A timeline step in the current tab. */
  | { readonly type: 'select-step'; readonly stepId: number }
  /** A citation, "View in All Steps", "View this page in Evidence" or "View the page before it". */
  | ({ readonly type: 'follow' } & Citation)
  | { readonly type: 'toggle-row'; readonly stepId: number }
  | { readonly type: 'play' | 'pause' | 'previous' | 'next' | 'tick' }
  | { readonly type: 'explore'; readonly control: string; readonly value: string }
  | { readonly type: 'reset' }
  | { readonly type: 'toggle-panel' }

export type ReduceViewer = (run: RunRecord, state: ViewerState, action: ViewerAction) => ViewerState

export function initialViewer(run: RunRecord): ViewerState {
  const first = run.evidence[0]
  if (!first) throw new Error('The walkthrough requires recorded evidence')
  return {
    open: false, tab: 'Evidence', evidenceStepId: first.stepId,
    failedStepId: run.steps.find(step => step.kind === 'failed')?.id ?? null,
    expandedSteps: new Set(), panel: false, replay: { phase: 'initial' }, exploration: null, followed: null
  }
}

// The clock belongs to the player. A position can only resolve inside one step.
export function replayFrame(step: StepRecord, index: number): ActionFrame {
  const action = step.actions[index]
  if (!action) throw new RangeError('Action outside selected step')
  return action.frame
}

export function resetReplay(tab: Exclude<Tab, 'All Steps'>, state: ReplayState): ReplayState {
  if (tab === 'Evidence') return { phase: 'initial' }
  return state.phase === 'playing' ? { ...state, phase: 'paused' } : state
}
