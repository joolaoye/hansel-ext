import { getEventListeners } from 'node:events'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { eighthPaper as run } from '../fixtures/eighth-paper'
import type { RunEvent } from '../shared/run'
import { scriptedRun } from './scripted'

const source = scriptedRun(run)

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
})
afterEach(() => {
  vi.useRealTimers()
})

async function collect(signal: AbortSignal, observe?: (event: RunEvent) => void) {
  const events: RunEvent[] = []
  for await (const event of source.start('any prompt', signal)) {
    events.push(event)
    observe?.(event)
  }
  return events
}

function expectIdle(signal: AbortSignal) {
  expect(vi.getTimerCount()).toBe(0)
  expect(getEventListeners(signal, 'abort')).toHaveLength(0)
}

test('the full recording emits each event at its start time', async () => {
  const { signal } = new AbortController()
  const times: number[] = []
  const result = collect(signal, () => times.push(Date.now()))
  await vi.advanceTimersByTimeAsync(30500)
  const events = await result
  const expected: RunEvent[] = [
    { type: 'phase', phase: 'thinking' },
    { type: 'acknowledging', text: run.acknowledgment },
    { type: 'phase', phase: 'opening' },
    { type: 'phase', phase: 'running' }
  ]
  const starts = [0, 600, 1000, 1500]
  let time = 1500
  for (const step of run.steps) {
    expected.push({ type: 'step-start', stepId: step.id, title: step.title, job: step.job })
    starts.push(time)
    step.actions.forEach((action, index) => {
      expected.push({ type: 'action', stepId: step.id, index, action })
      starts.push(time)
      if (step.id >= 2 && step.id <= 8) time += index === 0 ? 750 : 850
      else time += action.frame.kind === 'result' ? 2200 : 1300
    })
    expected.push({ type: 'step-complete', step })
    starts.push(time)
  }
  expect(events).toEqual([...expected, { type: 'done', run }])
  expect(times).toEqual([...starts, 30500])
  const last = events.at(-1)
  expect(last?.type === 'done' && last.run).toBe(run)
  expectIdle(signal)
})

test.each([
  ['thinking', 300, { phase: 'thinking' }],
  ['acknowledgment', 700, { type: 'acknowledging' }],
  ['opening', 1200, { phase: 'opening' }],
  ['paper action', 6000, { type: 'action', stepId: 2, index: 0 }],
  ['final action', 30499, { type: 'action', stepId: 13, index: 1 }]
] as const)('abort during %s immediately ends the trace', async (_, ms, current) => {
  const controller = new AbortController()
  const seen: RunEvent[] = []
  const result = collect(controller.signal, event => seen.push(event))
  await vi.advanceTimersByTimeAsync(ms)
  expect(seen.at(-1)).toMatchObject(current)
  const prefix = [...seen]
  controller.abort()
  expect(await result).toEqual([...prefix, { type: 'stopped' }])
  expectIdle(controller.signal)
})

test('abort between steps prevents the next step from starting', async () => {
  const controller = new AbortController()
  const result = collect(controller.signal, event => {
    if (event.type === 'step-complete') controller.abort()
  })
  await vi.advanceTimersByTimeAsync(5400)
  expect((await result).slice(5)).toEqual([
    ...run.steps[0]!.actions.map((action, index) => ({ type: 'action', stepId: 1, index, action })),
    { type: 'step-complete', step: run.steps[0] }, { type: 'stopped' }
  ])
  expectIdle(controller.signal)
})

test('a pre-aborted signal yields only stopped', async () => {
  expect(await collect(AbortSignal.abort())).toEqual([{ type: 'stopped' }])
})

test('breaking out during an action leaves no timer or listener', async () => {
  const { signal } = new AbortController()
  const consume = async () => {
    for await (const event of source.start(run.prompt, signal)) {
      if (event.type === 'action') break
    }
  }
  const result = consume()
  await vi.advanceTimersByTimeAsync(1500)
  await result
  expectIdle(signal)
})

test('parallel starts have independent cancellation', async () => {
  const first = new AbortController()
  const second = new AbortController()
  const a = collect(first.signal)
  const b = collect(second.signal)
  await vi.advanceTimersByTimeAsync(300)
  first.abort()
  expect(await a).toEqual([{ type: 'phase', phase: 'thinking' }, { type: 'stopped' }])
  await vi.advanceTimersByTimeAsync(30200)
  expect((await b).at(-1)).toEqual({ type: 'done', run })
  expectIdle(second.signal)
})
