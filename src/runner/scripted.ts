import tokens from '../../design-system/tokens.json'
import type { RunEvent, RunRecord, RunSource } from '../shared/run'

function* script(run: RunRecord): Generator<[event: RunEvent, duration?: number]> {
  const timer = tokens.motion.timer
  yield [{ type: 'phase', phase: 'thinking' }, timer.thinking.$value.value]
  yield [{ type: 'acknowledging', text: run.acknowledgment }, timer.acknowledgment.$value.value]
  yield [{ type: 'phase', phase: 'opening' }, timer.opening.$value.value]
  yield [{ type: 'phase', phase: 'running' }]

  for (const step of run.steps) {
    const { id: stepId, title, job } = step
    yield [{ type: 'step-start', stepId, title, job }]
    for (const [index, action] of step.actions.entries()) {
      yield [{ type: 'action', stepId, index, action }, action.liveMs]
    }
    yield [{ type: 'step-complete', step }]
  }
  yield [{ type: 'done', run }]
}

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>(resolve => {
    function finish() {
      clearTimeout(timer)
      signal.removeEventListener('abort', finish)
      resolve()
    }
    const timer = setTimeout(finish, ms)
    signal.addEventListener('abort', finish)
  })
}

export function scriptedRun(run: RunRecord): RunSource {
  return {
    // Any message starts this run, so another request is named after its own words.
    title: prompt => prompt === run.prompt ? run.title : prompt,
    async *start(_prompt, signal) {
      for (const [event, duration] of script(run)) {
        if (signal.aborted) {
          yield { type: 'stopped' }
          return
        }
        yield event
        if (duration && !signal.aborted) await wait(duration, signal)
      }
    }
  }
}
