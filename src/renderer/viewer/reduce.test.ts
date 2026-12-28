import { describe, expect, test } from 'vitest'
import { eighthPaper as run } from '../../fixtures/eighth-paper'
import { initialViewer, type ViewerAction, type ViewerState } from '../../shared/replay'
import { reduceViewer } from './reduce'
import { viewedPage } from './view'

function dispatchAll(state: ViewerState, actions: readonly ViewerAction[]): ViewerState {
  return actions.reduce((current, action) => reduceViewer(run, current, action), state)
}

describe('reduceViewer', () => {
  test('first opening shows Evidence at step 1', () => {
    const start = initialViewer(run)
    expect(start).toMatchObject({
      open: false,
      tab: 'Evidence',
      evidenceStepId: 1,
      failedStepId: 13,
      panel: false,
      replay: { phase: 'initial' },
      exploration: null,
      followed: null
    })

    const opened = reduceViewer(run, start, { type: 'toggle' })
    expect(opened.open).toBe(true)
    expect(opened.tab).toBe('Evidence')
    expect(opened.evidenceStepId).toBe(1)
    expect(opened.replay).toEqual({ phase: 'initial' })
  })

  test('tab switching clears replay and exploration, keeps Evidence step, resets Failed Attempts to first failure', () => {
    const opened = dispatchAll(initialViewer(run), [
      { type: 'toggle' },
      { type: 'select-step', stepId: 9 },
      { type: 'play' },
      { type: 'explore', control: 'tab', value: 'References' },
      { type: 'toggle-panel' }
    ])
    expect(opened.evidenceStepId).toBe(9)
    expect(opened.replay).toEqual({ phase: 'paused', index: 0 })
    expect(opened.exploration).toEqual({ tab: 'References' })
    expect(opened.panel).toBe(true)

    const allSteps = reduceViewer(run, opened, { type: 'select-tab', tab: 'All Steps' })
    expect(allSteps).toMatchObject({
      tab: 'All Steps',
      evidenceStepId: 9,
      replay: { phase: 'initial' },
      exploration: null,
      panel: true
    })

    const backToEvidence = reduceViewer(run, allSteps, { type: 'select-tab', tab: 'Evidence' })
    expect(backToEvidence.evidenceStepId).toBe(9)

    const failed = reduceViewer(run, backToEvidence, { type: 'select-tab', tab: 'Failed Attempts' })
    expect(failed).toMatchObject({
      tab: 'Failed Attempts',
      failedStepId: 13,
      evidenceStepId: 9,
      replay: { phase: 'initial' },
      exploration: null
    })
  })

  test('selecting a timeline step resets replay and exploration', () => {
    const state = dispatchAll(initialViewer(run), [
      { type: 'toggle' },
      { type: 'play' },
      { type: 'explore', control: 'download', value: 'notice' },
      { type: 'select-step', stepId: 12 }
    ])
    expect(state.evidenceStepId).toBe(12)
    expect(state.replay).toEqual({ phase: 'initial' })
    expect(state.exploration).toBeNull()

    // Invalid evidence step is ignored.
    expect(reduceViewer(run, state, { type: 'select-step', stepId: 2 })).toBe(state)
  })

  test('follow opens the card, switches tab, clears replay/exploration, and records a new link even when repeated', () => {
    const start = dispatchAll(initialViewer(run), [
      { type: 'play' },
      { type: 'explore', control: 'tab', value: 'References' },
      { type: 'toggle-panel' }
    ])

    const first = reduceViewer(run, start, { type: 'follow', tab: 'All Steps', stepId: 13 })
    expect(first).toMatchObject({
      open: true,
      tab: 'All Steps',
      replay: { phase: 'initial' },
      exploration: null,
      panel: true,
      followed: { tab: 'All Steps', stepId: 13 }
    })
    expect(first.expandedSteps.has(13)).toBe(true)
    expect(start.expandedSteps.size).toBe(0)

    const second = reduceViewer(run, first, { type: 'follow', tab: 'All Steps', stepId: 13 })
    expect(second.followed).toEqual(first.followed)
    expect(second.followed).not.toBe(first.followed)
    expect(reduceViewer(run, second, { type: 'toggle' }).followed).toBeNull()
    expect(reduceViewer(run, second, { type: 'select-tab', tab: 'Evidence' }).followed).toBeNull()
    expect(second.expandedSteps.has(13)).toBe(true)

    const citation1 = reduceViewer(run, second, { type: 'follow', tab: 'Evidence', stepId: 9 })
    expect(citation1).toMatchObject({
      open: true,
      tab: 'Evidence',
      evidenceStepId: 9,
      followed: { tab: 'Evidence', stepId: 9 }
    })
    expect(citation1.expandedSteps.has(13)).toBe(true)
  })

  test('All Steps allows multiple rows expanded independently and immutably', () => {
    const s0 = initialViewer(run)
    const s1 = reduceViewer(run, s0, { type: 'toggle-row', stepId: 1 })
    const s2 = reduceViewer(run, s1, { type: 'toggle-row', stepId: 13 })
    expect([...s2.expandedSteps]).toEqual([1, 13])
    expect([...s1.expandedSteps]).toEqual([1])
    expect([...s0.expandedSteps]).toEqual([])

    const s3 = reduceViewer(run, s2, { type: 'toggle-row', stepId: 1 })
    expect([...s3.expandedSteps]).toEqual([13])
  })

  test('replay state table on 3-action Evidence step (step 12)', () => {
    const base = dispatchAll(initialViewer(run), [
      { type: 'toggle' },
      { type: 'select-step', stepId: 12 }
    ])
    expect(base.replay).toEqual({ phase: 'initial' })

    // initial -> play -> playing(0) -> tick -> playing(1) -> tick -> finished(2) -> tick (no-op)
    const p0 = reduceViewer(run, base, { type: 'play' })
    expect(p0.replay).toEqual({ phase: 'playing', index: 0 })

    const p1 = reduceViewer(run, p0, { type: 'tick' })
    expect(p1.replay).toEqual({ phase: 'playing', index: 1 })

    const p2 = reduceViewer(run, p1, { type: 'tick' })
    expect(p2.replay).toEqual({ phase: 'finished', index: 2 })

    // Tick stops on last action.
    expect(reduceViewer(run, p2, { type: 'tick' })).toBe(p2)

    // Finished -> play restarts at first action.
    expect(reduceViewer(run, p2, { type: 'play' }).replay).toEqual({ phase: 'playing', index: 0 })

    // Pause -> Resume continues from current action.
    const paused = reduceViewer(run, p1, { type: 'pause' })
    expect(paused.replay).toEqual({ phase: 'paused', index: 1 })
    expect(reduceViewer(run, paused, { type: 'play' }).replay).toEqual({ phase: 'playing', index: 1 })

    // From initial: Previous goes to second-to-last (1), Next goes to first (0).
    expect(reduceViewer(run, base, { type: 'previous' }).replay).toEqual({ phase: 'paused', index: 1 })
    expect(reduceViewer(run, base, { type: 'next' }).replay).toEqual({ phase: 'paused', index: 0 })

    // Bounds: Previous clamps at 0; Next advances and finishes at last (2).
    const atStart = reduceViewer(run, base, { type: 'next' })
    expect(reduceViewer(run, atStart, { type: 'previous' }).replay).toEqual({ phase: 'paused', index: 0 })

    const atMid = reduceViewer(run, atStart, { type: 'next' })
    expect(atMid.replay).toEqual({ phase: 'paused', index: 1 })

    const atEnd = reduceViewer(run, atMid, { type: 'next' })
    expect(atEnd.replay).toEqual({ phase: 'finished', index: 2 })
    expect(reduceViewer(run, atEnd, { type: 'next' }).replay).toEqual({ phase: 'finished', index: 2 })
    expect(reduceViewer(run, atEnd, { type: 'previous' }).replay).toEqual({ phase: 'paused', index: 1 })

    // Previous and Next pause playback.
    expect(reduceViewer(run, p1, { type: 'previous' }).replay).toEqual({ phase: 'paused', index: 0 })
    expect(reduceViewer(run, p0, { type: 'next' }).replay).toEqual({ phase: 'paused', index: 1 })
  })

  test('replay state table on 2-action Failed Attempts step (step 13)', () => {
    const failed = dispatchAll(initialViewer(run), [
      { type: 'toggle' },
      { type: 'select-tab', tab: 'Failed Attempts' }
    ])
    expect(failed.replay).toEqual({ phase: 'initial' })

    // From initial: Previous -> second-to-last (0), Next -> first (0).
    expect(reduceViewer(run, failed, { type: 'previous' }).replay).toEqual({ phase: 'paused', index: 0 })
    expect(reduceViewer(run, failed, { type: 'next' }).replay).toEqual({ phase: 'paused', index: 0 })

    const p0 = reduceViewer(run, failed, { type: 'play' })
    expect(p0.replay).toEqual({ phase: 'playing', index: 0 })

    const p1 = reduceViewer(run, p0, { type: 'tick' })
    expect(p1.replay).toEqual({ phase: 'finished', index: 1 })
    expect(reduceViewer(run, p1, { type: 'tick' })).toBe(p1)
  })

  test('reset rules differ between Evidence and Failed Attempts, and exploration never mutates the frozen run', () => {
    const evidenceExploring = dispatchAll(initialViewer(run), [
      { type: 'toggle' },
      { type: 'select-step', stepId: 12 },
      { type: 'play' },
      { type: 'tick' },
      { type: 'explore', control: 'tab', value: 'References' },
      { type: 'explore', control: 'organization', value: 'Larkmoor University' }
    ])
    expect(evidenceExploring.replay).toEqual({ phase: 'paused', index: 1 })
    expect(evidenceExploring.exploration).toEqual({ tab: 'References', organization: 'Larkmoor University' })

    // Frozen fixture stays untouched.
    expect(run.steps[11]?.after?.controls).toEqual({ tab: 'Abstract' })
    expect(Object.isFrozen(run.steps[11]?.after?.controls)).toBe(true)

    const evidenceReset = reduceViewer(run, evidenceExploring, { type: 'reset' })
    expect(evidenceReset.exploration).toBeNull()
    expect(evidenceReset.replay).toEqual({ phase: 'initial' })

    const failedExploring = dispatchAll(initialViewer(run), [
      { type: 'toggle' },
      { type: 'select-tab', tab: 'Failed Attempts' },
      { type: 'play' },
      { type: 'explore', control: 'download', value: 'notice' }
    ])
    expect(failedExploring.replay).toEqual({ phase: 'paused', index: 0 })

    const failedReset = reduceViewer(run, failedExploring, { type: 'reset' })
    expect(failedReset.exploration).toBeNull()
    expect(failedReset.replay).toEqual({ phase: 'paused', index: 0 })
  })

  test('collapse pauses playback and retains selected tab and step', () => {
    const playing = dispatchAll(initialViewer(run), [
      { type: 'toggle' },
      { type: 'select-step', stepId: 12 },
      { type: 'play' },
      { type: 'tick' },
      { type: 'toggle-panel' }
    ])
    const collapsed = reduceViewer(run, playing, { type: 'toggle' })
    expect(collapsed).toMatchObject({
      open: false,
      panel: true,
      tab: 'Evidence',
      evidenceStepId: 12,
      replay: { phase: 'paused', index: 1 }
    })

    const reopened = reduceViewer(run, collapsed, { type: 'toggle' })
    expect(reopened).toMatchObject({
      open: true,
      tab: 'Evidence',
      evidenceStepId: 12,
      replay: { phase: 'paused', index: 1 }
    })
  })

  test('the side panel stays open across steps, tabs and collapsing, and carries the page over', () => {
    const exploring = dispatchAll(initialViewer(run), [
      { type: 'toggle' },
      { type: 'select-step', stepId: 12 },
      { type: 'next' },
      { type: 'explore', control: 'tab', value: 'References' }
    ])
    const shown = reduceViewer(run, exploring, { type: 'toggle-panel' })
    expect(shown).toEqual({ ...exploring, panel: true })
    expect(viewedPage(run, shown)).toEqual(viewedPage(run, exploring))
    expect(reduceViewer(run, shown, { type: 'toggle-panel' })).toEqual(exploring)

    for (const action of [
      { type: 'select-step', stepId: 9 }, { type: 'select-tab', tab: 'Failed Attempts' },
      { type: 'follow', tab: 'All Steps', stepId: 13 }, { type: 'toggle' }, { type: 'reset' }
    ] as const) expect(reduceViewer(run, shown, action).panel).toBe(true)
  })

  test('the viewed page is named after its site, even when a request was refused', () => {
    const at = (...actions: ViewerAction[]) => viewedPage(run, dispatchAll(initialViewer(run), actions))
    expect(at()).toMatchObject({ siteName: 'Beaver dam reading list', highlights: ['row-8'], cursor: null })
    expect(at({ type: 'select-tab', tab: 'Failed Attempts' })).toMatchObject({
      siteName: 'Small Catchments', address: 'smallcatchments.example/14/3/slow-water.pdf', highlights: undefined
    })
    expect(at({ type: 'select-tab', tab: 'All Steps' })).toBeNull()
  })
})
