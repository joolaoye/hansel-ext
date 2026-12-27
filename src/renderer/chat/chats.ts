import { newChat, reduceChat, type ChatAction, type ChatState } from './state'

export interface Chat {
  readonly id: number
  readonly state: ChatState
}

/** Lives in memory, so every launch starts without chats. */
export interface Chats {
  /** Newest first. At most one has no messages yet: the new chat. */
  readonly list: readonly Chat[]
  readonly current: number
  /** A new object each time the composer of the current chat should take the focus. */
  readonly focus: object | null
}

export type ChatsAction =
  | { readonly type: 'new' }
  | { readonly type: 'open'; readonly id: number; readonly focus?: boolean }
  | { readonly type: 'chat'; readonly id: number; readonly action: ChatAction }

export const firstChat: Chats = { list: [{ id: 0, state: newChat }], current: 0, focus: null }

export function reduceChats(chats: Chats, action: ChatsAction): Chats {
  switch (action.type) {
    case 'new': {
      // An unsent draft waits in the new chat, so there is never a second one.
      const waiting = chats.list.find(chat => chat.state.turns.length === 0)
      if (waiting) return { ...chats, current: waiting.id, focus: {} }
      const id = chats.list[0]!.id + 1
      return { list: [{ id, state: newChat }, ...chats.list], current: id, focus: {} }
    }
    case 'open': return { ...chats, current: action.id, focus: action.focus ? {} : null }
    case 'chat': return {
      ...chats, list: chats.list.map(chat =>
        chat.id === action.id ? { ...chat, state: reduceChat(chat.state, action.action) } : chat)
    }
  }
}

/** What a person can read in a chat. A response counts once it is shown. */
export function messages({ turns }: ChatState): string[] {
  return turns.flatMap(({ text, acknowledgment, phase, run }) => [
    text,
    ...acknowledgment === null ? [] : [acknowledgment],
    ...phase === 'done' && run ? [run.claims.map(claim => claim.text).join(' ')] : []
  ])
}

export interface Searchable {
  readonly id: number
  readonly title: string
  readonly messages: readonly string[]
}

export interface Found {
  readonly id: number
  readonly title: string
  /** The first message that matches, cut to start near the match. */
  readonly excerpt: string | null
}

export function matchIndex(text: string, query: string) {
  return text.toLowerCase().indexOf(query.toLowerCase())
}

const lead = 24

function excerpt(text: string, query: string) {
  const index = matchIndex(text, query)
  if (index <= lead) return text
  const start = text.indexOf(' ', index - lead) + 1
  return '…' + text.slice(start > 0 && start <= index ? start : index)
}

export function searchChats(chats: readonly Searchable[], query: string): Found[] {
  return chats.flatMap(({ id, title, messages }) => {
    const message = messages.find(text => matchIndex(text, query) >= 0)
    if (message === undefined && matchIndex(title, query) < 0) return []
    const found = message === undefined ? null : excerpt(message, query)
    // A chat named after its message would otherwise show the same words twice.
    return [{ id, title, excerpt: found === title ? null : found }]
  })
}
