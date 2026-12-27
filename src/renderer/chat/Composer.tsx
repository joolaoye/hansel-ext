import { ArrowUp, Paperclip, Reply, Square, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { IconButton } from '../foundation/controls'
import { Icon } from '../foundation/Icon'
import styles from './Composer.module.css'
import { FileCards } from './FileCards'
import type { Attachment } from './files'
import { Tooltip } from './Tooltip'

const canvas = document.createElement('canvas').getContext('2d')!

/** Whether the draft is too long for the space between the two buttons. */
function useWraps(row: RefObject<HTMLElement | null>, input: RefObject<HTMLElement | null>, draft: string) {
  const [wraps, setWraps] = useState(false)
  useLayoutEffect(() => {
    // Measured apart from the input, whose own width depends on the answer.
    function measure() {
      const style = getComputedStyle(row.current!)
      canvas.font = getComputedStyle(input.current!).font
      const beside = parseFloat(style.getPropertyValue('--beside'))
      setWraps(canvas.measureText(draft).width > row.current!.clientWidth - beside)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(row.current!)
    return () => observer.disconnect()
  }, [row, input, draft])
  return wraps
}

export function Composer({ inputRef, inChat, working, draft, reply, files, onDraft, onSend, onStop, onRemoveReply, onAttach, onDetach }: {
  inputRef: RefObject<HTMLTextAreaElement | null>
  inChat: boolean
  working: boolean
  draft: string
  reply: string | null
  files: readonly Attachment[]
  onDraft: (text: string) => void
  onSend: () => void
  onStop: () => void
  onRemoveReply: () => void
  onAttach: (files: Attachment[]) => void
  onDetach: (index: number) => void
}) {
  const picker = useRef<HTMLInputElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const wraps = useWraps(row, inputRef, draft)
  // The buttons then move to a row of their own, under the text.
  const stacked = files.length > 0 || draft.includes('\n') || wraps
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
        <FileCards files={files} label="Files to send" className={styles.files} onRemove={onDetach} />
      )}
      <div ref={row} className={styles.row} data-stacked={stacked || undefined}>
        <IconButton className={styles.attach} label="Attach" icon={<Icon icon={Paperclip} />} size={38} round onClick={() => picker.current!.click()} />
        <input ref={picker} type="file" multiple hidden onChange={event => {
          const files = Array.from(event.target.files!, ({ name, size }) => ({ name, size }))
          // Lets the same file be picked again after it is removed.
          event.target.value = ''
          if (files.length > 0) onAttach(files)
        }} />
        <textarea ref={inputRef} rows={1} aria-label={prompt} placeholder={prompt} value={draft}
          onChange={event => onDraft(event.target.value)} onKeyDown={onKeyDown} />
        <Tooltip label="Stop" side="above" hidden={!working}>{button}</Tooltip>
      </div>
    </div>
  )
}
