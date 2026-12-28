import { PanelLeft } from 'lucide-react'
import { useEffect, useEffectEvent, useRef } from 'react'
import type { ConversationProps } from '../contracts'
import type { RunRecord } from '../../shared/run'
import { IconButton } from '../foundation/controls'
import { Icon } from '../foundation/Icon'
import { LivePanel } from '../live/LivePanel'
import { Composer } from './Composer'
import styles from './Conversation.module.css'
import { nextMessage } from './state'
import { timing } from './timing'
import { isWorking } from './turn'
import { TurnView } from './TurnView'
import { useFollow } from './useFollow'

export function Conversation(props: ConversationProps) {
  const { chat, dispatch, title, hidden, focus, sidebarOpen, onToggleSidebar } = props
  const { source, PageView, viewerOpen, onToggleViewer, onCitation, onRun, renderRunCard, runPanel } = props
  const input = useRef<HTMLTextAreaElement>(null)
  const previewFooter = useRef<HTMLButtonElement>(null)
  const controller = useRef<AbortController>(null)
  const nextId = useRef(0)

  const { turns, draft, reply, files, panel } = chat
  const current = turns.at(-1)
  const phase = current?.phase
  const inChat = current !== undefined
  const working = phase !== undefined && isWorking(phase)
  const { scroller, content, hold, resume } = useFollow(working || phase === 'folding', [current?.id, phase, hidden].join(' '))

  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    if (focus && !hidden) input.current?.focus()
  }, [focus, hidden])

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
    const message = nextMessage(chat)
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
    <div className={styles.chat} hidden={hidden}>
      <main className={styles.main} data-new={!inChat || undefined}>
        <header className={styles.header}>
          <IconButton className={styles.toggle} label="Toggle sidebar" icon={<Icon icon={PanelLeft} />} size={36}
            aria-expanded={sidebarOpen} onClick={onToggleSidebar} />
          <h1>{title}</h1>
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
            files={files}
            onDraft={text => dispatch({ type: 'draft', text })} onSend={send} onStop={stop}
            onAttach={files => {
              dispatch({ type: 'attach', files })
              input.current?.focus()
            }}
            onDetach={index => {
              dispatch({ type: 'detach', index })
              input.current?.focus()
            }}
            onRemoveReply={() => {
              dispatch({ type: 'reply', text: null })
              input.current?.focus()
            }} />
        </footer>
      </main>
      <LivePanel view={phase === 'running' && panel ? current!.live : null} PageView={PageView} onHide={hidePanel} />
      {runPanel}
    </div>
  )
}
