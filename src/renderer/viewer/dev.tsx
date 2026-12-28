import { StrictMode, useReducer, useState } from 'react'
import { createRoot } from 'react-dom/client'
import 'virtual:hansel-tokens.css'
import '../foundation/base.css'
import { eighthPaper } from '../../fixtures/eighth-paper'
import { initialViewer } from '../../shared/replay'
import { tabsFor, type Condition } from '../../shared/study'
import type { ActionFrame } from '../../shared/run'
import { RecordedPage } from '../recorded-pages/RecordedPage'
import { reduceViewer } from './reduce'
import { RunCard } from './RunCard'
import { RunPanel } from './RunPanel'

function DevApp() {
  const [condition, setCondition] = useState<Condition>('extension')
  const [state, dispatch] = useReducer(
    (s: ReturnType<typeof initialViewer>, a: Parameters<typeof reduceViewer>[2]) =>
      reduceViewer(eighthPaper, s, a),
    eighthPaper,
    run => reduceViewer(run, initialViewer(run), { type: 'toggle' })
  )

  const tabs = tabsFor(condition)

  const listStep = eighthPaper.steps[0]!
  const paperStep = eighthPaper.steps[1]!
  const driveStep = eighthPaper.steps[8]!
  const searchStep = eighthPaper.steps[9]!
  const issueStep = eighthPaper.steps[10]!
  const articleStep = eighthPaper.steps[11]!
  const failedStep = eighthPaper.steps[12]!

  const gallery: { title: string; frame: ActionFrame; highlights?: string[]; cursor?: string; live?: boolean; controls?: Record<string, string> }[] = [
    {
      title: 'Reading list (Evidence ring on row-8)',
      frame: { kind: 'page', page: listStep.kind === 'captured' ? listStep.after : (null as never), target: '' },
      highlights: ['row-8']
    },
    {
      title: 'Paper (Abara 2018, cursor on download)',
      frame: { kind: 'page', page: paperStep.kind === 'captured' ? paperStep.after : (null as never), target: '' },
      cursor: 'download'
    },
    {
      title: 'Drive folder (Evidence ring on count)',
      frame: { kind: 'page', page: driveStep.kind === 'captured' ? driveStep.after : (null as never), target: '' },
      highlights: ['count']
    },
    {
      title: 'Search',
      frame: { kind: 'page', page: searchStep.kind === 'captured' ? searchStep.after : (null as never), target: '' }
    },
    {
      title: 'Journal issue (cursor on slow-water)',
      frame: { kind: 'page', page: issueStep.kind === 'captured' ? issueStep.after : (null as never), target: '' },
      cursor: 'slow-water'
    },
    {
      title: 'Article (Evidence rings on download + organization)',
      frame: { kind: 'page', page: articleStep.kind === 'captured' ? articleStep.after : (null as never), target: '' },
      highlights: ['download', 'organization']
    },
    {
      title: 'Article (Downloads off notice)',
      frame: { kind: 'page', page: articleStep.kind === 'captured' ? articleStep.after : (null as never), target: '' },
      controls: { download: 'notice' }
    },
    {
      title: 'Article (Organization picker)',
      frame: { kind: 'page', page: articleStep.kind === 'captured' ? articleStep.after : (null as never), target: '' },
      controls: { organization: 'open' }
    },
    {
      title: 'Article (Organization chosen)',
      frame: { kind: 'page', page: articleStep.kind === 'captured' ? articleStep.after : (null as never), target: '' },
      controls: { organization: 'Larkmoor University' }
    },
    {
      title: 'Article (References tab)',
      frame: { kind: 'page', page: articleStep.kind === 'captured' ? articleStep.after : (null as never), target: '' },
      controls: { tab: 'References' }
    },
    {
      title: 'Failed result (Recorded viewer)',
      frame: failedStep.kind === 'failed' ? { kind: 'result', result: failedStep.result } : (null as never)
    },
    {
      title: 'Failed result (Live raw response)',
      frame: failedStep.kind === 'failed' ? { kind: 'result', result: failedStep.result } : (null as never),
      live: true
    }
  ]

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '24px 16px 64px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ margin: 0, font: 'var(--typography-title)' }}>Viewer Workbench</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            onClick={() => {
              setCondition('reproduction')
              if (state.tab === 'Failed Attempts') dispatch({ type: 'select-tab', tab: 'Evidence' })
            }}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-control)',
              border: 'var(--border-width-hairline) solid var(--color-semantic-border-frame)',
              background: condition === 'reproduction' ? 'var(--color-semantic-surface-selected)' : 'var(--color-semantic-surface-default)',
              font: 'var(--typography-caption-strong)'
            }}
          >
            Reproduction (2 tabs)
          </button>
          <button
            type="button"
            onClick={() => setCondition('extension')}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-control)',
              border: 'var(--border-width-hairline) solid var(--color-semantic-border-frame)',
              background: condition === 'extension' ? 'var(--color-semantic-surface-selected)' : 'var(--color-semantic-surface-default)',
              font: 'var(--typography-caption-strong)'
            }}
          >
            Extension (3 tabs)
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'toggle' })}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-control)',
              border: 'var(--border-width-hairline) solid var(--color-semantic-border-frame)',
              font: 'var(--typography-caption-strong)'
            }}
          >
            {state.open ? 'Collapse card' : 'Open card'}
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'follow', tab: 'Evidence', stepId: 9 })}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-control)',
              border: 'var(--border-width-hairline) solid var(--color-semantic-border-frame)',
              font: 'var(--typography-caption-strong)'
            }}
          >
            Citation 1 (Evidence 9)
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'follow', tab: 'All Steps', stepId: 13 })}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-control)',
              border: 'var(--border-width-hairline) solid var(--color-semantic-border-frame)',
              font: 'var(--typography-caption-strong)'
            }}
          >
            Citation 2 (All Steps 13)
          </button>
        </div>
      </header>

      {state.open && (
        <div style={{ display: 'flex', height: state.panel ? 640 : undefined }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <RunCard run={eighthPaper} tabs={tabs} state={state} dispatch={dispatch} PageView={RecordedPage} />
          </div>
          <RunPanel run={eighthPaper} state={state} dispatch={dispatch} PageView={RecordedPage}
            onHide={() => dispatch({ type: 'toggle-panel' })} />
        </div>
      )}

      <section aria-label="Recorded page gallery" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ margin: '16px 0 0', font: 'var(--typography-title)' }}>Recorded Page Gallery</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          {gallery.map(item => (
            <div
              key={item.title}
              style={{
                border: 'var(--border-width-emphasis) solid var(--color-semantic-border-frame)',
                borderRadius: 'var(--radius-card)',
                background: 'var(--color-semantic-surface-default)'
              }}
            >
              <div style={{
                padding: '8px 12px',
                borderBottom: 'var(--border-width-hairline) solid var(--color-semantic-border-divider)',
                background: 'var(--color-semantic-surface-subtle)',
                font: 'var(--typography-caption-strong)',
                borderRadius: 'calc(var(--radius-card) - var(--border-width-emphasis)) calc(var(--radius-card) - var(--border-width-emphasis)) 0 0'
              }}>
                {item.title}
              </div>
              <div style={{ height: 340 }}>
                <RecordedPage
                  frame={item.frame}
                  highlights={item.highlights}
                  cursor={item.cursor}
                  live={item.live}
                  controls={item.controls}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DevApp />
  </StrictMode>
)
