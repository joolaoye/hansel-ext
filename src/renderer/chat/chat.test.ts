import { expect, test } from 'vitest'
import { eighthPaper as run } from '../../fixtures/eighth-paper'
import type { RunEvent } from '../../shared/run'
import { activityRows } from './activity'
import { newChat, nextMessage, reduceChat, type ChatState } from './state'
import { timing } from './timing'
import { newTurn, reduceTurn } from './turn'

const events: RunEvent[] = [
  { type: 'phase', phase: 'thinking' },
  { type: 'acknowledging', text: run.acknowledgment },
  { type: 'phase', phase: 'opening' },
  { type: 'phase', phase: 'running' },
  ...run.steps.flatMap((step): RunEvent[] => [
    { type: 'step-start', stepId: step.id, title: step.title, job: step.job },
    ...step.actions.map((action, index): RunEvent => ({ type: 'action', stepId: step.id, index, action })),
    { type: 'step-complete', step }
  ]),
  { type: 'done', run }
]

/** Every event up to and including the first match. */
function until(matches: (event: RunEvent) => boolean) {
  const index = events.findIndex(matches)
  if (index < 0) throw new Error('No such event')
  return events.slice(0, index + 1)
}
const started = (id: number) => until(e => e.type === 'step-start' && e.stepId === id)
const acted = (id: number, index: number) => until(e => e.type === 'action' && e.stepId === id && e.index === index)
const completed = (id: number) => until(e => e.type === 'step-complete' && e.step.id === id)
const stop: RunEvent = { type: 'stopped' }

const play = (list: readonly RunEvent[]) => list.reduce(reduceTurn, newTurn(1, 'Go', 'thinking'))
const rows = (list: readonly RunEvent[]) => activityRows(play(list))
const lines = (list: readonly RunEvent[]) => rows(list).map(({ label, failed, detail }) =>
  [label, ...failed ? ['Failed'] : [], ...detail ? [detail] : []].join(', '))

test('consecutive steps of one job share a row', () => {
  expect(lines(events)).toEqual([
    'Opened the reading list, Eight papers', 'Saved papers to Drive, Papers 1 to 7',
    'Checked the Drive folder, Seven PDFs', 'Found the eighth paper, Slow Water',
    'Download the PDF, Failed, Access denied'
  ])
  expect(rows(events).map(row => row.key)).toEqual([1, 2, 9, 10, 13])
  expect(rows(events).some(row => row.active)).toBe(false)
})

test('only the latest row is active, and rows appear as their jobs begin', () => {
  expect(rows(started(1)).map(row => [row.label, row.active])).toEqual([['Opening the reading list', true]])
  expect(rows(started(9)).map(row => [row.label, row.active])).toEqual([
    ['Opened the reading list', false], ['Saved papers to Drive', false], ['Checking the Drive folder', true]
  ])
})

test('the saved count follows completed steps', () => {
  expect(lines(started(2)).at(-1)).toBe('Saving papers to Drive, 0 of 8 saved')
  expect(lines(acted(6, 1)).at(-1)).toBe('Saving papers to Drive, 4 of 8 saved')
  expect(rows(acted(6, 1)).at(-1)?.panel).toEqual(
    ['Abara 2018', 'Lindqvist 2020', 'Reyes 2017', 'Tamm 2021'].map(label => ({ label, value: 'Saved to Drive' })))
})

test('a stopped row keeps the present tense and claims no result', () => {
  expect(rows([...completed(5), stop]).at(-1)).toMatchObject({
    label: 'Saving papers to Drive', active: false, detail: '4 of 8 saved'
  })
  expect(lines([...acted(9, 0), stop])).toEqual([
    'Opened the reading list, Eight papers', 'Saved papers to Drive, Papers 1 to 7', 'Checking the Drive folder'
  ])
  expect(lines([...acted(13, 0), stop]).at(-1)).toBe('Downloading the PDF')
  expect(lines([...acted(13, 1), stop]).at(-1)).toBe('Download the PDF, Failed, Access denied')
})

test('the refusal stays out of the interface until its result arrives', () => {
  for (const list of [started(13), acted(13, 0)]) {
    expect(rows(list).at(-1)).toMatchObject({ label: 'Downloading the PDF', failed: false, detail: null })
    expect(JSON.stringify(rows(list))).not.toMatch(/denied|403|Failed/)
  }
  expect(rows(acted(13, 1)).at(-1)).toEqual({
    key: 13, label: 'Download the PDF', active: true, failed: true, detail: 'Access denied',
    panel: [
      { label: 'Request', value: 'smallcatchments.example/14/3/slow-water.pdf' },
      { label: 'Response', value: '403 Forbidden' },
      { label: 'Message', value: '“This PDF is not included in your current access.”' }
    ]
  })
})

test('other panels show the page, then its result', () => {
  const page = { label: 'Page', value: 'drive.example/beaver-dam-reading-list' }
  expect(rows(acted(1, 1))[0]?.panel).toEqual([page])
  expect(rows(completed(1))[0]?.panel).toEqual([page, { label: 'Result', value: 'Read eight titles.' }])
})

test('the live view follows actions, and a response keeps the last page name', () => {
  expect(play(started(1)).live).toBeNull()
  expect(play(acted(5, 1)).live).toMatchObject({
    stepId: 5, tabName: 'Groundwater Notes', address: 'groundwaternotes.example/dry-summers',
    action: { note: 'Tamm 2021.pdf saved to Drive' }
  })
  expect(play(acted(13, 1)).live).toMatchObject({
    stepId: 13, tabName: 'Small Catchments', address: 'smallcatchments.example/14/3/slow-water.pdf'
  })
})

test('a stopped turn keeps its partial trace and ignores later events', () => {
  const stopped = play([...acted(4, 0), stop])
  expect(stopped).toMatchObject({ phase: 'stopped', run: null })
  expect(stopped.steps.map(step => step.id)).toEqual([1, 2, 3, 4])
  expect(events.reduce(reduceTurn, stopped)).toBe(stopped)
})

const send = (state: ChatState, text: string, id: number) =>
  reduceChat(reduceChat(state, { type: 'draft', text }), { type: 'send', id })
const emit = (state: ChatState, id: number, list: readonly RunEvent[]) =>
  list.reduce((chat, event) => reduceChat(chat, { type: 'event', id, event }), state)

test('sending waits for the run and for folding, and keeps the draft', () => {
  const working = reduceChat(send(newChat, 'Go', 1), { type: 'draft', text: 'Next' })
  const folding = emit(working, 1, events)
  expect(folding.turns[0]?.phase).toBe('folding')
  for (const state of [working, folding]) {
    expect(nextMessage(state)).toBeNull()
    expect(reduceChat(state, { type: 'send', id: 2 })).toBe(state)
    expect(state.draft).toBe('Next')
  }
  const done = reduceChat(folding, { type: 'folded', id: 1 })
  expect(done).toMatchObject({ draft: 'Next', turns: [{ phase: 'done', run }] })
  expect(nextMessage(done)).toBe('note')
  expect(nextMessage({ ...done, draft: '  ' })).toBeNull()
})

test('files wait with the draft and go out with the message', () => {
  const [a, b] = [{ name: 'a.pdf', size: 1 }, { name: 'b.pdf', size: 2 }]
  const attached = reduceChat(newChat, { type: 'attach', files: [a, b] })
  // Files alone do not send, because the message still needs words.
  expect(nextMessage(attached)).toBeNull()
  const more = reduceChat(reduceChat(attached, { type: 'attach', files: [a] }), { type: 'detach', index: 0 })
  expect(more.files).toEqual([b, a])
  const sent = send(more, 'Go', 1)
  expect(sent.files).toEqual([])
  expect(sent.turns[0]!.files).toEqual([b, a])
})

test('a message after a response gets a note, with its quote', () => {
  const done = reduceChat(emit(send(newChat, 'Go', 1), 1, events), { type: 'folded', id: 1 })
  const replied = send(reduceChat(done, { type: 'reply', text: 'I saved seven papers to Drive.' }), 'Why?', 2)
  expect(replied).toMatchObject({ draft: '', reply: null })
  expect(replied.turns.map(turn => [turn.text, turn.phase, turn.quote])).toEqual([
    ['Go', 'done', null], ['Why?', 'note', 'I saved seven papers to Drive.']
  ])
})

test('a stopped turn stays above the next run, which reopens the panel', () => {
  const running = reduceChat(emit(send(newChat, 'First', 1), 1, acted(3, 0)), { type: 'toggle-panel' })
  expect(running.panel).toBe(false)
  const next = send(emit(running, 1, [stop]), 'Second', 2)
  expect(next.panel).toBe(true)
  expect(next.turns.map(turn => [turn.text, turn.phase])).toEqual([['First', 'stopped'], ['Second', 'thinking']])
})

test('hiding the panel leaves the run alone', () => {
  const running = emit(send(newChat, 'Go', 1), 1, acted(3, 0))
  expect(reduceChat(running, { type: 'toggle-panel' }).turns).toBe(running.turns)
})

test('timing comes from the tokens', () => {
  expect(timing).toEqual({
    finishWithPanel: 420, finishWithoutPanel: 300, panelUnmount: 450, copiedReset: 2000, fold: 300
  })
})
