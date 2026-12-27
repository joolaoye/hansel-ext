import { expect, test } from 'vitest'
import { eighthPaper as run } from '../../fixtures/eighth-paper'
import { scriptedRun } from '../../runner/scripted'
import { firstChat, messages, reduceChats, searchChats, type Chats, type ChatsAction } from './chats'
import type { ChatAction } from './state'

const apply = (chats: Chats, ...actions: ChatsAction[]) => actions.reduce(reduceChats, chats)
const say = (id: number, text: string): ChatsAction[] =>
  ([{ type: 'draft', text }, { type: 'send', id: 1 }] satisfies ChatAction[]).map(action => ({ type: 'chat', id, action }))
const finish = (id: number): ChatsAction[] =>
  ([{ type: 'event', id: 1, event: { type: 'done', run } }, { type: 'folded', id: 1 }] satisfies ChatAction[])
    .map(action => ({ type: 'chat', id, action }))

test('a new chat keeps the finished one, newest first', () => {
  const finished = apply(firstChat, ...say(0, run.prompt), ...finish(0))
  const next = apply(finished, { type: 'new' })
  expect(next.list.map(chat => chat.id)).toEqual([1, 0])
  expect(next.list[1]).toBe(finished.list[0])
  expect(next.current).toBe(1)
  expect(next.focus).not.toBeNull()
  expect(apply(next, { type: 'open', id: 0 })).toMatchObject({ current: 0, focus: null })
})

test('there is only ever one empty chat, and its draft waits', () => {
  const drafted = apply(firstChat, ...say(0, 'Go'), { type: 'new' },
    { type: 'chat', id: 1, action: { type: 'draft', text: 'Half a thought' } }, { type: 'open', id: 0 })
  const back = apply(drafted, { type: 'new' })
  expect(back.list).toHaveLength(2)
  expect(back.current).toBe(1)
  expect(back.list[0]!.state.draft).toBe('Half a thought')
})

test('events reach their own chat while another is open', () => {
  const chats = apply(firstChat, ...say(0, 'First'), { type: 'new' }, ...say(1, 'Second'), ...finish(0))
  expect(chats.current).toBe(1)
  expect(chats.list.map(chat => chat.state.turns[0]!.phase)).toEqual(['thinking', 'done'])
})

test('only the recorded request uses the recorded title', () => {
  const { title } = scriptedRun(run)
  expect(title(run.prompt)).toBe('Save eight papers to Drive')
  expect(title('Book a table')).toBe('Book a table')
})

test('a response can be found only once it is shown', () => {
  const working = apply(firstChat, ...say(0, 'Go'))
  expect(messages(working.list[0]!.state)).toEqual(['Go'])
  const done = apply(working, ...finish(0))
  expect(messages(done.list[0]!.state).at(-1)).toBe(run.claims.map(claim => claim.text).join(' '))
})

test('search matches titles and messages literally, ignoring case', () => {
  const response = 'I saved seven papers to Drive. The publisher blocked access to the eighth.'
  const chats = [
    { id: 2, title: 'Is 100% (all) enough?', messages: ['Is 100% (all) enough?'] },
    { id: 1, title: 'Save eight papers to Drive', messages: ['Save the papers.', response] }
  ]
  const find = (query: string) => searchChats(chats, query).map(({ id, excerpt }) => [id, excerpt])
  expect(find('SEVEN')).toEqual([[1, response]])
  expect(find('publisher')).toEqual([[1, '…papers to Drive. The publisher blocked access to the eighth.']])
  expect(find('100% (')).toEqual([[2, null]])
  expect(find('eight papers')).toEqual([[1, null]])
  expect(find('.*')).toEqual([])
})
