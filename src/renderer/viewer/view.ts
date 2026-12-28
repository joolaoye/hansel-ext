import type { ActionFrame, RunRecord, StepRecord } from '../../shared/run'
import { replayFrame, type ViewerState } from '../../shared/replay'

/** The page on show. The run card and the side panel both draw it from here. */
export interface ViewedPage {
  readonly step: StepRecord
  readonly frame: ActionFrame
  readonly siteName: string
  readonly address: string
  readonly highlights: readonly string[] | undefined
  readonly cursor: string | null
}

function currentFrame(step: StepRecord, { replay }: ViewerState): ActionFrame | null {
  if (replay.phase !== 'initial') return step.actions[replay.index] ? replayFrame(step, replay.index) : null
  if (step.kind === 'captured') return { kind: 'page', page: step.after, target: '' }
  return step.kind === 'failed' ? { kind: 'result', result: step.result } : null
}

/** A refused request has no page, so it keeps the name of the site it was made from. */
function nameOf(step: StepRecord, frame: ActionFrame): string {
  if (frame.kind === 'page') return frame.page.title
  const from = step.actions.findLast(action => action.frame.kind === 'page')?.frame
  return from?.kind === 'page' ? from.page.title : frame.result.request
}

/** Null in All Steps, which has no page. */
export function viewedPage(run: RunRecord, state: ViewerState): ViewedPage | null {
  if (state.tab === 'All Steps') return null
  const id = state.tab === 'Evidence' ? state.evidenceStepId : state.failedStepId
  const step = run.steps.find(step => step.id === id)
  const frame = step && currentFrame(step, state)
  if (!frame) return null
  const { phase } = state.replay
  const exploring = state.exploration !== null
  const settled = phase === 'initial' || phase === 'finished'
  return {
    step, frame,
    siteName: nameOf(step, frame),
    address: frame.kind === 'page' ? frame.page.address : frame.result.request,
    highlights: state.tab === 'Evidence' && !exploring && settled
      ? run.evidence.find(entry => entry.stepId === id)?.targets : undefined,
    cursor: !exploring && phase !== 'initial' && frame.kind === 'page' ? frame.target : null
  }
}
