import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react'
import type { ConversationProps } from '../contracts'
import type { RunRecord } from '../../shared/run'
import { IconButton } from '../foundation/controls'
import sidebarIcon from '../foundation/assets/sidebar.svg'
import { LivePanel } from '../live/LivePanel'
import { Composer } from './Composer'
import styles from './Conversation.module.css'
import { chatTitle, Sidebar } from './Sidebar'
import { newChat, nextMessage, reduceChat } from './state'
import { timing } from './timing'
import { isWorking } from './turn'
import { TurnView } from './TurnView'
import { useFollow } from './useFollow'

export function Conversation(props: ConversationProps) {
  const { source, PageView, viewerOpen, onToggleViewer, onCitation, onRun, renderRunCard } = props
  const [state, dispatch] = useReducer(reduceChat, newChat)
  const [sidebar, setSidebar] = useState(true)
  const input = useRef<HTMLInputElement>(null)
  const previewFooter = useRef<HTMLButtonElement>(null)
  const controller = useRef<AbortController>(null)
  const nextId = useRef(0)

  const { turns, draft, reply, panel } = state
  const current = turns.at(-1)
  const phase = current?.phase
  const inChat = current !== undefined
  const working = phase !== undefined && isWorking(phase)
  const { scroller, content, hold, resume } = useFollow(working || phase === 'folding', current?.id + ' ' + phase)

  useEffect(() => () => controller.current?.abort(), [])

  const finish = useEffectEvent((id: number, run: RunRecord) => {
    dispatch({ type: 'folded', id })
    onRun(run)
  })
  const foldTime = panel ? timing.finishWithPanel : timing.finishWithoutPanel
  const folding = phase === 'folding' ? current : undefined
  const { id: foldingId, run: finishedRun } = folding ?? {}
  useEffect(() => {
    if (foldingId === undefined || !finishedRun) return
    const timer = setTimeout(() => finish(foldingId, finishedRun), foldTime)
    return () => clearTimeout(timer)
  }, [foldingId, finishedRun, foldTime])

  async function start(id: number, text: string) {
    const { signal } = controller.current = new AbortController()
    try {
      for await (const event of source.start(text, signal)) dispatch({ type: 'event', id, event })
    } catch (error) {
      if (!signal.aborted) throw error
    }
  }

  function send() {
    input.current?.focus()
    const message = nextMessage(state)
    if (!message) return
    const id = nextId.current++
    resume()
    dispatch({ type: 'send', id })
    if (message === 'run') void start(id, draft.trim())
  }

  function stop() {
    controller.current?.abort()
    // Take effect now. The source confirms with its own event, which is then ignored.
    if (current) dispatch({ type: 'event', id: current.id, event: { type: 'stopped' } })
    input.current?.focus()
  }

  function startNewChat() {
    controller.current?.abort()
    resume()
    dispatch({ type: 'new-chat' })
    onRun(null)
  }

  function startReply(text: string) {
    dispatch({ type: 'reply', text })
    input.current?.focus()
  }

  const togglePanel = () => dispatch({ type: 'toggle-panel' })

  function hidePanel() {
    togglePanel()
    previewFooter.current?.focus({ preventScroll: true })
  }

  return (
    <div className={styles.shell}>
      {sidebar && <Sidebar inChat={inChat} onNewChat={startNewChat} />}
      <main className={styles.main} data-new={!inChat || undefined}>
        <header className={styles.header}>
          <IconButton className={styles.toggle} label="Toggle sidebar" icon={sidebarIcon} size={36}
            aria-expanded={sidebar} onClick={() => setSidebar(!sidebar)} />
          <h1>{inChat ? chatTitle : 'New chat'}</h1>
        </header>
        <section ref={scroller} className={styles.conversation} aria-label="Conversation">
          <div ref={content} className={styles.column}>
            {turns.map(turn => (
              <TurnView key={turn.id} turn={turn} PageView={PageView} panel={panel} onTogglePanel={togglePanel}
                previewFooter={previewFooter} onHold={hold} viewerOpen={viewerOpen} onToggleViewer={onToggleViewer} onCitation={onCitation}
                renderRunCard={renderRunCard} onReply={startReply} />
            ))}
          </div>
        </section>
        <footer className={styles.footer}>
          <p className={styles.greeting} aria-hidden={inChat || undefined}>What should we work on?</p>
          <Composer inputRef={input} inChat={inChat} working={working} draft={draft} reply={reply}
            onDraft={text => dispatch({ type: 'draft', text })} onSend={send} onStop={stop}
            onRemoveReply={() => {
              dispatch({ type: 'reply', text: null })
              input.current?.focus()
            }} />
        </footer>
      </main>
      <LivePanel view={phase === 'running' && panel ? current!.live : null} PageView={PageView} onHide={hidePanel} />
    </div>
  )
}
