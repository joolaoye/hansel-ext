import { ArrowUp, File, Plus, Reply, Square, X } from 'lucide-react'
import { useRef, type KeyboardEvent, type RefObject } from 'react'
import { IconButton } from '../foundation/controls'
import { Icon } from '../foundation/Icon'
import styles from './Composer.module.css'
import { Tooltip } from './Tooltip'

export function Composer({ inputRef, inChat, working, draft, reply, files, onDraft, onSend, onStop, onRemoveReply, onAttach, onDetach }: {
  inputRef: RefObject<HTMLTextAreaElement | null>
  inChat: boolean
  working: boolean
  draft: string
  reply: string | null
  files: readonly string[]
  onDraft: (text: string) => void
  onSend: () => void
  onStop: () => void
  onRemoveReply: () => void
  onAttach: (names: string[]) => void
  onDetach: (index: number) => void
}) {
  const picker = useRef<HTMLInputElement>(null)
  function onKeyDown(event: KeyboardEvent) {
    // Enter and Escape belong to the input method while it is composing.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    // Shift and Option add a line instead.
    if (event.key === 'Enter' && !event.shiftKey && !event.altKey) {
      event.preventDefault()
      onSend()
    }
    if (event.key === 'Escape' && reply !== null) onRemoveReply()
  }
  const prompt = inChat ? 'Ask a follow-up' : 'Describe a task'
  const empty = !working && draft.trim() === ''
  // One button, so keyboard focus is not lost when the run ends on its own.
  const button = (
    <button type="button" className={styles.action} aria-label={working ? 'Stop' : 'Send'}
      data-stop={working || undefined} data-empty={empty || undefined} aria-disabled={empty || undefined}
      onClick={working ? onStop : onSend}>
      {working ? <Icon icon={Square} size={12} /> : <Icon icon={ArrowUp} />}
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
      {files.length > 0 && (
        <ul className={styles.files} aria-label="Files to send">
          {files.map((name, index) => (
            <li key={index} className={styles.file}>
              <Icon icon={File} size={14} />
              <span title={name}>{name}</span>
              <IconButton label={'Remove ' + name} icon={<Icon icon={X} size={12} />} round onClick={() => onDetach(index)} />
            </li>
          ))}
        </ul>
      )}
      <div className={styles.row}>
        <IconButton label="Attach" icon={<Icon icon={Plus} />} size={38} round onClick={() => picker.current!.click()} />
        <input ref={picker} type="file" multiple hidden onChange={event => {
          const names = Array.from(event.target.files!, file => file.name)
          // Lets the same file be picked again after it is removed.
          event.target.value = ''
          if (names.length > 0) onAttach(names)
        }} />
        <textarea ref={inputRef} rows={1} aria-label={prompt} placeholder={prompt} value={draft}
          onChange={event => onDraft(event.target.value)} onKeyDown={onKeyDown} />
        <Tooltip label="Stop" side="above" hidden={!working}>{button}</Tooltip>
      </div>
    </div>
  )
}
