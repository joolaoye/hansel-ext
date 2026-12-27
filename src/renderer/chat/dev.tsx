// Development only. Serve with `npm run workbench -- --port 5182` and open
// /chat/dev.html. Add ?speed=10 to run ten times faster.
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import 'virtual:hansel-tokens.css'
import '../foundation/base.css'
import tokens from '../../../design-system/tokens.json'
import { eighthPaper } from '../../fixtures/eighth-paper'
import type { RunEvent, RunRecord, RunSource } from '../../shared/run'
import type { PageViewProps } from '../contracts'
import { Conversation } from './Conversation'

const speed = Number(new URLSearchParams(location.search).get('speed')) || 1
const { thinking, acknowledgment, opening } = tokens.motion.timer

async function* script(run: RunRecord): AsyncGenerator<{ event: RunEvent; ms: number }> {
  yield { event: { type: 'phase', phase: 'thinking' }, ms: thinking.$value.value }
  yield { event: { type: 'acknowledging', text: run.acknowledgment }, ms: acknowledgment.$value.value }
  yield { event: { type: 'phase', phase: 'opening' }, ms: opening.$value.value }
  yield { event: { type: 'phase', phase: 'running' }, ms: 0 }
  for (const step of run.steps) {
    yield { event: { type: 'step-start', stepId: step.id, title: step.title, job: step.job }, ms: 0 }
    for (const [index, action] of step.actions.entries()) {
      yield { event: { type: 'action', stepId: step.id, index, action }, ms: action.liveMs }
    }
    yield { event: { type: 'step-complete', step }, ms: 0 }
  }
  yield { event: { type: 'done', run }, ms: 0 }
}

const fakeSource: RunSource = {
  async *start(_prompt, signal) {
    for await (const { event, ms } of script(eighthPaper)) {
      if (signal.aborted) break
      yield event
      if (ms) await new Promise<void>(resolve => {
        const timer = setTimeout(resolve, ms / speed)
        signal.addEventListener('abort', () => { clearTimeout(timer); resolve() }, { once: true })
      })
    }
    if (signal.aborted) yield { type: 'stopped' }
  }
}

function PlaceholderPage({ frame, cursor }: PageViewProps) {
  const [title, body] = frame.kind === 'page'
    ? [frame.page.title, frame.page.kind + ' page, cursor on ' + cursor]
    : [frame.result.response, frame.result.message]
  return (
    <div style={{ height: '100%', overflow: 'auto', padding: 24 }}>
      <strong>{title}</strong>
      <p>{body}</p>
    </div>
  )
}

function Workbench() {
  const [run, setRun] = useState<RunRecord | null>(null)
  const [open, setOpen] = useState(false)
  const [citation, setCitation] = useState('none')
  return (
    <Conversation source={fakeSource} PageView={PlaceholderPage} viewerOpen={open}
      onToggleViewer={() => setOpen(!open)}
      onCitation={({ tab, stepId }) => { setCitation(tab + ' ' + stepId); setOpen(true) }}
      onRun={next => { setRun(next); setOpen(false); setCitation('none') }}
      renderRunCard={() => run && (
        <div style={{ height: 480, border: '1px solid', borderRadius: 16, padding: 16 }}>
          Run card placeholder, {run.steps.length} steps. Citation followed: {citation}. <button>Focusable</button>
        </div>
      )} />
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><Workbench /></StrictMode>)
