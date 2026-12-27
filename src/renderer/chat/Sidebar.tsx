import { Search, SquarePen } from 'lucide-react'
import styles from './Sidebar.module.css'
import { Icon } from '../foundation/Icon'
import type { Searchable } from './chats'

/** `chats` have messages. When none is current, the new chat is. */
export function Sidebar({ chats, current, onNewChat, onSearch, onOpen }: {
  chats: readonly Searchable[]
  current: number
  onNewChat: () => void
  onSearch: () => void
  onOpen: (id: number) => void
}) {
  return (
    <aside className={styles.sidebar} aria-label="Chats">
      <button type="button" aria-current={chats.some(chat => chat.id === current) ? undefined : 'page'} onClick={onNewChat}>
        <Icon icon={SquarePen} /><span>New chat</span>
      </button>
      <button type="button" aria-haspopup="dialog" onClick={onSearch}><Icon icon={Search} /><span>Search</span></button>
      {chats.length > 0 && <h2>Recents</h2>}
      {chats.map(({ id, title }) => (
        <button key={id} type="button" className={styles.chat} title={title}
          aria-current={id === current ? 'page' : undefined} onClick={() => onOpen(id)}>
          <span>{title}</span>
        </button>
      ))}
    </aside>
  )
}
