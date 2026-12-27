import styles from './Sidebar.module.css'
import compose from '../foundation/assets/compose.svg'
import search from '../foundation/assets/search.svg'

export const chatTitle = 'Save eight papers to Drive'

const otherChats = ['Renew library books', 'Book a campsite for May', 'Find a used tripod']

/** Search and the other chats are part of the scene. They do nothing in the prototype. */
export function Sidebar({ inChat, onNewChat }: { inChat: boolean; onNewChat: () => void }) {
  return (
    <aside className={styles.sidebar} aria-label="Chats">
      <button type="button" aria-current={inChat ? undefined : 'page'} onClick={onNewChat}>
        <img src={compose} alt="" /><span>New chat</span>
      </button>
      <button type="button" aria-disabled="true"><img src={search} alt="" /><span>Search</span></button>
      <h2>Recents</h2>
      {inChat && <button type="button" aria-current="page"><span>{chatTitle}</span></button>}
      {otherChats.map(title => (
        <button key={title} type="button" className={styles.other} aria-disabled="true"><span>{title}</span></button>
      ))}
    </aside>
  )
}
