import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { eighthPaper as run, papers } from '../src/fixtures/eighth-paper'
import { counts } from '../src/shared/run'
import { initialViewer, replayFrame, resetReplay } from '../src/shared/replay'
import { parseCondition, tabsFor } from '../src/shared/study'
import { tokenCSS } from '../tooling/tokens'
import tokens from '../design-system/tokens.json'

test('only the dedicated tab is conditional', () => {
  expect(parseCondition(undefined)).toBe('reproduction')
  expect(() => parseCondition('pilot')).toThrow()
  expect(tabsFor('reproduction')).toEqual(['Evidence', 'All Steps'])
  expect(tabsFor('extension')).toEqual(['Evidence', 'Failed Attempts', 'All Steps'])
})

test('one fixed run supplies both citations, counts and the initial selection', () => {
  expect(run.prompt).toBe('Save the eight papers on my beaver dam reading list to Drive.')
  expect(run.claims.map(c => c.text).join(' ')).toBe(
    'I saved seven papers to Drive. The publisher blocked access to the eighth.')
  expect(run.claims.map(c => c.citation)).toEqual([
    { tab: 'Evidence', stepId: 9 }, { tab: 'All Steps', stepId: 13 }
  ])
  expect(counts(run)).toEqual({ pages: 12, failures: 1, steps: 14, evidence: 3 })
  expect(run.steps.map(s => s.id)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1))
  expect(run.evidence.map(e => e.stepId)).toEqual([1, 9, 12])
  expect(initialViewer(run)).toMatchObject({ open: false, tab: 'Evidence', evidenceStepId: 1, failedStepId: 13 })
  expect(papers.filter(p => p.size)).toHaveLength(7)
  expect(run.steps.slice(1, 8).every(s => s.outcome === 'Saved to Drive')).toBe(true)
})

test('recorded actions and evidence do not turn an untried option into a failed attempt', () => {
  const targets = run.steps.map(step => step.actions.map(({ frame }) =>
    frame.kind === 'page' ? frame.target : frame.result.response))
  expect(targets).toEqual([
    ['heading', 'titles', 'row-8'], ...Array(7).fill(['heading', 'download']),
    ['heading', 'filenames', 'count'], ['query'], ['heading'],
    ['slow-water', 'heading', 'access-options'], ['download', '403 Forbidden'], []
  ])
  expect(run.evidence[2]?.targets).toEqual(['download', 'organization'])
  const article = run.steps[11]!
  const failed = run.steps[12]!
  expect(failed).toMatchObject({ kind: 'failed', after: null, result: { response: '403 Forbidden' } })
  expect(failed.before).toBe(article.after)
  expect(replayFrame(article, 0)).toMatchObject({ page: { kind: 'issue' } })
  expect(replayFrame(failed, 0)).toMatchObject({ page: article.after })
  expect(replayFrame(failed, 1).kind).toBe('result')
  expect(Object.isFrozen(failed.actions[0]?.frame)).toBe(true)
  expect(Object.isFrozen(article.after?.controls)).toBe(true)
})

test('steps group into the approved activity rows', () => {
  const rows = new Map<string, number[]>()
  for (const { id, job } of run.steps) if (job) rows.set(job.settled, [...rows.get(job.settled) ?? [], id])
  expect([...rows]).toEqual([
    ['Opened the reading list', [1]], ['Saved papers to Drive', [2, 3, 4, 5, 6, 7, 8]],
    ['Checked the Drive folder', [9]], ['Found the eighth paper', [10, 11, 12]], ['Download the PDF', [13]]
  ])
})

test('captured pages carry the content that the evidence points to', () => {
  const [list, folder, article] = run.evidence.map(e => run.steps[e.stepId - 1]!.after!)
  expect(list).toMatchObject({ kind: 'list', address: 'drive.example/beaver-dam-reading-list' })
  expect(list?.kind === 'list' && list.rows[7]?.title).toBe('Slow Water: Beaver Dams and Late-Summer Streamflow')
  expect(folder?.kind === 'drive' && folder.files.map(f => f.name)).toEqual(['Abara 2018.pdf', 'Haddad 2019.pdf',
    'Lindqvist 2020.pdf', 'Moreau 2023.pdf', 'Reyes 2017.pdf', 'Tamm 2021.pdf', 'Whitlock 2022.pdf'])
  expect(article?.controls).toEqual({ tab: 'Abstract' })
  expect(run.evidence.every(e => e.description)).toBe(true)
  // The interface may show that access options were read, never what they would have done.
  expect(JSON.stringify([run.claims, run.evidence.map(e => e.description), run.steps.map(s => [s.title, s.outcome, s.job])]))
    .not.toMatch(/organization|institution|untried|never tried/i)
})

test('every custom property used in the interface exists', () => {
  // A component can also set one for another, such as the preview hiding the cursor's word.
  const css = [tokenCSS(tokens), ...globSync('src/**/*.css').map(file => readFileSync(file, 'utf8'))].join('\n')
  for (const file of globSync('src/**/*.{css,tsx}')) {
    const source = readFileSync(file, 'utf8')
    const used = Array.from(source.matchAll(/var\((--[\w-]+)/g), match => match[1]!)
    const missing = used.filter(key => !css.includes(key + ':') && !source.includes("'" + key + "'"))
    expect(missing, file).toEqual([])
  }
})

test('replay cannot cross steps, and reset only retains the failure position', () => {
  for (const step of run.steps) {
    expect(() => replayFrame(step, -1)).toThrow(RangeError)
    expect(() => replayFrame(step, step.actions.length)).toThrow(RangeError)
  }
  const playing = { phase: 'playing', index: 0 } as const
  expect(resetReplay('Evidence', playing)).toEqual({ phase: 'initial' })
  expect(resetReplay('Failed Attempts', playing)).toEqual({ phase: 'paused', index: 0 })
  expect(tokens.motion.timer['replay-step'].$value).toEqual({ value: 1500, unit: 'ms' })
  expect(run.steps[1]?.actions.map(a => a.liveMs)).toEqual([750, 850])
  expect(run.steps[12]?.actions.map(a => a.liveMs)).toEqual([1300, 2200])
})

test('CSS preserves role aliases, timing and shadow order', () => {
  const css = tokenCSS(tokens)
  expect(css).toContain('--color-semantic-border-composer: var(--color-primitive-gray-gray-10)')
  expect(css).toContain('--radius-composer: var(--radius-xl)')
  expect(css).toContain('--motion-transition-panel: 420ms var(--motion-easing-standard) 0ms')
  expect(css).toContain('3px var(--color-semantic-evidence-highlight-gap), 0px 0px 0px 6px')
  expect(() => tokenCSS({ bad: { $value: '{missing}' } })).toThrow(/Invalid token/)
  expect(() => tokenCSS({ bad: { $value: '{bad}' } })).toThrow(/Invalid token/)
})
