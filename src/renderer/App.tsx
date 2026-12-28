import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react'
import { initialViewer, type ViewerAction, type ViewerState } from '../shared/replay'
import type { RunRecord, RunSource } from '../shared/run'
import type { Tab } from '../shared/study'
import { firstChat, messages, reduceChats } from './chat/chats'
import { Conversation } from './chat/Conversation'
import styles from './chat/Conversation.module.css'
import { Search } from './chat/Search'
import { isShortcut } from './chat/shortcuts'
import { Sidebar } from './chat/Sidebar'
import type { ConversationProps } from './contracts'
import { RecordedPage } from './recorded-pages/RecordedPage'
import { reduceViewer } from './viewer/reduce'
import { RunCard } from './viewer/RunCard'
import { RunPanel } from './viewer/RunPanel'

type Session = { readonly run: RunRecord; readonly viewer: ViewerState } | null
type SessionAction = ViewerAction | { readonly type: 'run'; readonly run: RunRecord }

function reduceSession(session: Session, action: SessionAction): Session {
  if (action.type === 'run') return { run: action.run, viewer: initialViewer(action.run) }
  return session && { ...session, viewer: reduceViewer(session.run, session.viewer, action) }
}

type ChatProps = Omit<ConversationProps,
  'PageView' | 'viewerOpen' | 'onToggleViewer' | 'onCitation' | 'onRun' | 'renderRunCard' | 'runPanel'>

/** A conversation with its own run card, which stays as it was while another chat is open. */
function Chat({ tabs, ...conversation }: ChatProps & { tabs: readonly Tab[] }) {
  const { hidden } = conversation
  const [session, dispatch] = useReducer(reduceSession, null)
  const panelToggle = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (hidden) dispatch({ type: 'pause' }) }, [hidden])
  return (
    <Conversation {...conversation} PageView={RecordedPage}
      viewerOpen={session?.viewer.open ?? false}
      onToggleViewer={() => dispatch({ type: 'toggle' })}
      onCitation={citation => dispatch({ type: 'follow', ...citation })}
      onRun={run => dispatch({ type: 'run', run })}
      renderRunCard={() => session && (
        <RunCard run={session.run} tabs={tabs} state={session.viewer} dispatch={dispatch} PageView={RecordedPage}
          panelToggle={panelToggle} />
      )}
      runPanel={session && (
        <RunPanel run={session.run} state={session.viewer} dispatch={dispatch} PageView={RecordedPage} onHide={() => {
          dispatch({ type: 'toggle-panel' })
          panelToggle.current?.focus({ preventScroll: true })
        }} />
      )} />
  )
}

/** The tabs are the only thing that differs between the study's two versions. */
export function App({ source, tabs }: { source: RunSource; tabs: readonly Tab[] }) {
  const [{ list, current, focus }, dispatch] = useReducer(reduceChats, firstChat)
  const [sidebar, setSidebar] = useState(true)
  const [searching, setSearching] = useState(false)

  const started = list.flatMap(({ id, state }) => state.turns[0]
    ? [{ id, title: source.title(state.turns[0].text), messages: messages(state) }] : [])

  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (isShortcut(event, 'K')) setSearching(true)
    else if (isShortcut(event, 'N')) {
      setSearching(false)
      dispatch({ type: 'new' })
    } else return
    event.preventDefault()
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onShortcut(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return (
    <div className={styles.shell}>
      {sidebar && <Sidebar chats={started} current={current} onNewChat={() => dispatch({ type: 'new' })}
        onSearch={() => setSearching(true)} onOpen={id => dispatch({ type: 'open', id })} />}
      {list.map(({ id, state }) => (
        <Chat key={id} tabs={tabs} source={source} chat={state} hidden={id !== current} focus={focus}
          title={started.find(chat => chat.id === id)?.title ?? 'New chat'}
          dispatch={action => dispatch({ type: 'chat', id, action })}
          sidebarOpen={sidebar} onToggleSidebar={() => setSidebar(!sidebar)} />
      ))}
      {searching && <Search chats={started} onClose={() => setSearching(false)}
        onNewChat={() => dispatch({ type: 'new' })} onOpen={id => dispatch({ type: 'open', id, focus: true })} />}
    </div>
  )
}
