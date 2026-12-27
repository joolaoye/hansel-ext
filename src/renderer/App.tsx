import { useReducer } from 'react'
import { initialViewer, type ViewerAction, type ViewerState } from '../shared/replay'
import type { RunRecord, RunSource } from '../shared/run'
import type { Tab } from '../shared/study'
import { Conversation } from './chat/Conversation'
import { RecordedPage } from './recorded-pages/RecordedPage'
import { reduceViewer } from './viewer/reduce'
import { RunCard } from './viewer/RunCard'

type Session = { readonly run: RunRecord; readonly viewer: ViewerState } | null
type SessionAction = ViewerAction | { readonly type: 'run'; readonly run: RunRecord | null }

function reduceSession(session: Session, action: SessionAction): Session {
  if (action.type === 'run') return action.run && { run: action.run, viewer: initialViewer(action.run) }
  return session && { ...session, viewer: reduceViewer(session.run, session.viewer, action) }
}

/** The tabs are the only thing that differs between the study's two versions. */
export function App({ source, tabs }: { source: RunSource; tabs: readonly Tab[] }) {
  const [session, dispatch] = useReducer(reduceSession, null)
  return (
    <Conversation source={source} PageView={RecordedPage}
      viewerOpen={session?.viewer.open ?? false}
      onToggleViewer={() => dispatch({ type: 'toggle' })}
      onCitation={citation => dispatch({ type: 'follow', ...citation })}
      onRun={run => dispatch({ type: 'run', run })}
      renderRunCard={() => session && (
        <RunCard run={session.run} tabs={tabs} state={session.viewer} dispatch={dispatch} PageView={RecordedPage} />
      )} />
  )
}
