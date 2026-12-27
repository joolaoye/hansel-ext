import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { IconButton } from '../foundation/controls'
import chatIcon from '../foundation/assets/chat.svg'
import closeIcon from '../foundation/assets/close.svg'
import compose from '../foundation/assets/compose.svg'
import { matchIndex, searchChats, type Searchable } from './chats'
import styles from './Search.module.css'
import { isShortcut, shortcutLabel } from './shortcuts'

interface Option {
  readonly key: string
  readonly icon: string
  readonly title: string
  readonly excerpt: string | null
  readonly shortcut?: string
  readonly choose: () => void
}

function Marked({ text, query }: { text: string; query: string }) {
  const index = query ? matchIndex(text, query) : -1
  if (index < 0) return text
  const end = index + query.length
  return <>{text.slice(0, index)}<b>{text.slice(index, end)}</b>{text.slice(end)}</>
}

/** Mount to open. `chats` are newest first. */
export function Search({ chats, onOpen, onNewChat, onClose }: {
  chats: readonly Searchable[]
  onOpen: (id: number) => void
  onNewChat: () => void
  onClose: () => void
}) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const query = text.trim()

  // The browser keeps the focus inside, closes on Escape and gives the focus back.
  useEffect(() => { if (!dialog.current!.open) dialog.current!.showModal() }, [])

  const found: Option[] = (query ? searchChats(chats, query) : chats.map(chat => ({ ...chat, excerpt: null })))
    .map(chat => ({
      key: 'chat-' + chat.id, icon: chatIcon, title: chat.title, excerpt: chat.excerpt, choose: () => onOpen(chat.id)
    }))
  const actions: Option[] = query ? [] : [{
    key: 'new', icon: compose, title: 'New chat', excerpt: null, shortcut: shortcutLabel('N'), choose: onNewChat
  }]
  const options = [...found, ...actions]
  const groups = [
    { label: query ? 'Chats' : 'Recents', options: found }, { label: 'Actions', options: actions }
  ].filter(group => group.options.length > 0)

  useEffect(() => {
    dialog.current!.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' })
  }, [active, query])

  /** Closing first gives the focus back. The close event comes too late for a quick second ⌘K. */
  function close() {
    dialog.current!.close()
    onClose()
  }

  function choose(option: Option) {
    close()
    option.choose()
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === 'Escape' || isShortcut(event, 'K')) {
      event.preventDefault()
      event.stopPropagation()
      return close()
    }
    if (options.length === 0 || event.target !== event.currentTarget.querySelector('input')) return
    const move = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (move) setActive((active + move + options.length) % options.length)
    else if (event.key === 'Enter') choose(options[active]!)
    else return
    event.preventDefault()
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-label="Search chats" onClose={onClose} onKeyDown={onKeyDown}
      onPointerDown={event => { if (event.target === event.currentTarget) close() }}>
      <div className={styles.panel}>
        <div className={styles.top}>
          <input autoFocus role="combobox" aria-label="Search chats" placeholder="Search chats" value={text}
            aria-expanded={options.length > 0} aria-controls={id} aria-autocomplete="list"
            aria-activedescendant={options[active] && id + options[active].key}
            onChange={event => { setText(event.target.value); setActive(0) }} />
          <IconButton label="Close search" icon={closeIcon} onClick={close} />
        </div>
        <div className={styles.results}>
          {options.length === 0 && <p role="status">No chats match “{query}”</p>}
          <div id={id} role="listbox" aria-label="Results">
            {groups.map(({ label, options: rows }) => (
              <div key={label} role="group" aria-label={label}>
                <div className={styles.label} aria-hidden="true">{label}</div>
                {rows.map(option => {
                  const index = options.indexOf(option)
                  return (
                    <div key={option.key} id={id + option.key} role="option" aria-selected={index === active}
                      className={styles.option} onPointerMove={() => setActive(index)} onClick={() => choose(option)}>
                      <img src={option.icon} alt="" />
                      <span className={styles.text}>
                        <span><Marked text={option.title} query={query} /></span>
                        {option.excerpt !== null && <small><Marked text={option.excerpt} query={query} /></small>}
                      </span>
                      {option.shortcut ? <kbd>{option.shortcut}</kbd> : index === active && <kbd aria-hidden="true">↵</kbd>}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className={styles.keys} aria-hidden="true">
          {options.length > 0 && <>
            <span>Move <kbd>↑</kbd><kbd>↓</kbd></span>
            <span>Open <kbd>↵</kbd></span>
          </>}
          <span>Close <kbd>Esc</kbd></span>
        </div>
      </div>
    </dialog>
  )
}
