import { ArrowUp, Plus, Reply, Square, X } from 'lucide-react'
import type { KeyboardEvent, RefObject } from 'react'
import { IconButton } from '../foundation/controls'
import { Icon } from '../foundation/Icon'
import styles from './Composer.module.css'
import { Tooltip } from './Tooltip'

export function Composer({ inputRef, inChat, working, draft, reply, onDraft, onSend, onStop, onRemoveReply }: {
  inputRef: RefObject<HTMLInputElement | null>
  inChat: boolean
  working: boolean
  draft: string
  reply: string | null
  onDraft: (text: string) => void
  onSend: () => void
  onStop: () => void
  onRemoveReply: () => void
}) {
  function onKeyDown(event: KeyboardEvent) {
    // Enter and Escape belong to the input method while it is composing.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === 'Enter') onSend()
    if (event.key === 'Escape' && reply !== null) onRemoveReply()
  }
  const prompt = inChat ? 'Ask a follow-up' : 'Describe a task'
  const empty = !working && draft.trim() === ''
  // One button, so keyboard focus is not lost when the run ends on its own.
  const button = (
    <button type="button" className={styles.action} aria-label={working ? 'Stop' : 'Send'}
      data-stop={working || undefined} data-empty={empty || undefined} aria-disabled={empty || undefined}
      onClick={working ? onStop : onSend}>
      {working ? <Icon icon={Square} size={12} /> : <Icon icon={ArrowUp} stroke={1.7} />}
    </button>
  )
  return (
    <div className={styles.composer} data-new={!inChat || undefined}>
      {reply !== null && (
        <div className={styles.reply}>
          <Icon icon={Reply} size={14} />
          <span>{reply}</span>
          <IconButton label="Remove reference" icon={<Icon icon={X} size={12} />} round onClick={onRemoveReply} />
        </div>
      )}
      <div className={styles.row}>
        <IconButton label="Attach" icon={<Icon icon={Plus} stroke={1.6} />} size={38} round aria-disabled="true" />
        <input ref={inputRef} aria-label={prompt} placeholder={prompt} value={draft}
          onChange={event => onDraft(event.target.value)} onKeyDown={onKeyDown} />
        <Tooltip label="Stop" side="above" hidden={!working}>{button}</Tooltip>
      </div>
    </div>
  )
}
