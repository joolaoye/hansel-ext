import type { RunEvent } from '../../shared/run'
import type { Attachment } from './files'
import { isWorking, newTurn, reduceTurn, type Turn } from './turn'

export interface ChatState {
  readonly turns: readonly Turn[]
  readonly draft: string
  /** The response being replied to. */
  readonly reply: string | null
  /** Waiting to go out with the draft. */
  readonly files: readonly Attachment[]
  /** Whether the person wants the live panel. It only shows while the browser runs. */
  readonly panel: boolean
}

export type ChatAction =
  | { readonly type: 'draft'; readonly text: string }
  | { readonly type: 'send'; readonly id: number }
  | { readonly type: 'event'; readonly id: number; readonly event: RunEvent }
  | { readonly type: 'folded'; readonly id: number }
  | { readonly type: 'reply'; readonly text: string | null }
  | { readonly type: 'attach'; readonly files: readonly Attachment[] }
  | { readonly type: 'detach'; readonly index: number }
  | { readonly type: 'toggle-panel' }

export const newChat: ChatState = { turns: [], draft: '', reply: null, files: [], panel: true }

/** What Enter or Send would do. While the agent works or folds, it does nothing. */
export function nextMessage({ turns, draft }: ChatState): 'run' | 'note' | null {
  const last = turns.at(-1)
  if (!draft.trim() || (last && (isWorking(last.phase) || last.phase === 'folding'))) return null
  return turns.some(turn => turn.run) ? 'note' : 'run'
}

function updateTurn(state: ChatState, id: number, update: (turn: Turn) => Turn): ChatState {
  return { ...state, turns: state.turns.map(turn => turn.id === id ? update(turn) : turn) }
}

export function reduceChat(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'draft': return { ...state, draft: action.text }
    case 'send': {
      const message = nextMessage(state)
      if (!message) return state
      const phase = message === 'run' ? 'thinking' : 'note'
      const turn = newTurn(action.id, state.draft.trim(), phase, state.reply, state.files)
      return { turns: [...state.turns, turn], draft: '', reply: null, files: [], panel: true }
    }
    case 'event': return updateTurn(state, action.id, turn => reduceTurn(turn, action.event))
    case 'folded': return updateTurn(state, action.id, turn =>
      turn.phase === 'folding' ? { ...turn, phase: 'done' } : turn)
    case 'reply': return { ...state, reply: action.text }
    case 'attach': return { ...state, files: [...state.files, ...action.files] }
    case 'detach': return { ...state, files: state.files.filter((_, index) => index !== action.index) }
    case 'toggle-panel': return state.turns.at(-1)?.phase === 'running' ? { ...state, panel: !state.panel } : state
  }
}
