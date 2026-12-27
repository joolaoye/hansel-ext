import type { Job, RecordedAction, RunEvent, RunRecord, StepRecord } from '../../shared/run'

export interface LiveStep {
  readonly id: number
  readonly title: string
  readonly job: Job | null
  readonly actions: readonly RecordedAction[]
  /** Null until the step completes. */
  readonly record: StepRecord | null
}

/** What the browser shows now. A response has no page, so its tab keeps the last page's name. */
export interface LiveView {
  readonly stepId: number
  readonly action: RecordedAction
  readonly tabName: string
  readonly address: string
}

/** `note` is a message sent after the response, which only gets the follow-up note. */
export type Phase =
  | 'thinking' | 'acknowledging' | 'opening' | 'running'
  | 'folding' | 'done' | 'stopped' | 'note'

/** Holds only what has been emitted. */
export interface Turn {
  readonly id: number
  readonly text: string
  readonly quote: string | null
  /** Names of the files sent with the message. */
  readonly files: readonly string[]
  readonly phase: Phase
  readonly acknowledgment: string | null
  readonly steps: readonly LiveStep[]
  readonly live: LiveView | null
  readonly run: RunRecord | null
}

export function newTurn(
  id: number, text: string, phase: Phase, quote: string | null = null, files: readonly string[] = []
): Turn {
  return { id, text, quote, files, phase, acknowledgment: null, steps: [], live: null, run: null }
}

/** The agent can still be stopped. */
export function isWorking(phase: Phase) {
  return phase === 'thinking' || phase === 'acknowledging' || phase === 'opening' || phase === 'running'
}

function updateStep(turn: Turn, id: number, update: (step: LiveStep) => LiveStep) {
  return turn.steps.map(step => step.id === id ? update(step) : step)
}

function viewOf(turn: Turn, stepId: number, action: RecordedAction): LiveView {
  const { frame } = action
  return frame.kind === 'page'
    ? { stepId, action, tabName: frame.page.title, address: frame.page.address }
    : { stepId, action, tabName: turn.live?.tabName ?? frame.result.request, address: frame.result.request }
}

/** A stopped or finished turn ignores anything that arrives late. */
export function reduceTurn(turn: Turn, event: RunEvent): Turn {
  if (!isWorking(turn.phase)) return turn
  switch (event.type) {
    case 'phase': return { ...turn, phase: event.phase }
    case 'acknowledging': return { ...turn, phase: 'acknowledging', acknowledgment: event.text }
    case 'step-start': {
      const { stepId: id, title, job } = event
      return { ...turn, steps: [...turn.steps, { id, title, job, actions: [], record: null }] }
    }
    case 'action': return {
      ...turn,
      steps: updateStep(turn, event.stepId, step => ({ ...step, actions: [...step.actions, event.action] })),
      live: viewOf(turn, event.stepId, event.action)
    }
    case 'step-complete': return {
      ...turn, steps: updateStep(turn, event.step.id, step => ({ ...step, record: event.step }))
    }
    case 'stopped': return { ...turn, phase: 'stopped' }
    case 'done': return { ...turn, phase: 'folding', run: event.run }
  }
}
