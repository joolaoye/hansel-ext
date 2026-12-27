import type { Gesture } from '../../shared/run'
import agentCursor from '../foundation/assets/agent-cursor.svg'
import styles from './AgentCursor.module.css'

interface Point { readonly x: number; readonly y: number }
interface Box extends Point { readonly width: number; readonly height: number }

export interface Spot {
  readonly target: string
  readonly box: Box
  /** The target's own corners, for the ring around it. Undefined when they are square. */
  readonly corners: string | undefined
  /** Where the arrow goes. Its tip is drawn at (2, 2). */
  readonly arrow: Point
  readonly word: 'below' | 'left' | 'right'
  /** False when the arrow appears in place, so nothing waits for it to arrive. */
  readonly travels: boolean
}

const words = { read: 'Reading', click: 'Clicking', search: 'Searching' } as const satisfies Record<Gesture, string>
/** From the arrow to the far edge of the longest word. */
const wordReach = 100

/** Layout offsets ignore transforms, so the scaled preview places the cursor correctly. */
function boxOf(target: HTMLElement, canvas: HTMLElement): Box {
  let x = 0, y = 0
  for (let el: HTMLElement | null = target; el && el !== canvas; el = el.offsetParent as HTMLElement | null) {
    x += el.offsetLeft
    y += el.offsetTop
  }
  return { x, y, width: target.offsetWidth, height: target.offsetHeight }
}

/** A heading's box is as wide as the page. Its words are what the agent reads. */
function wordsOf(target: HTMLElement, canvas: HTMLElement): Box {
  const whole = boxOf(target, canvas)
  const range = document.createRange()
  range.selectNodeContents(target)
  const words = range.getBoundingClientRect()
  const scale = canvas.getBoundingClientRect().width / canvas.offsetWidth
  // Not laid out yet. The page is placed again once it has a size.
  if (!words.width || !scale) return whole
  return { ...whole, x: whole.x + (words.left - target.getBoundingClientRect().left) / scale, width: words.width / scale }
}

/** Reading a group of options must not look like choosing one, so the tip rests in the gap. */
function between(group: HTMLElement, canvas: HTMLElement): Pick<Spot, 'arrow' | 'word'> {
  const [first, second] = Array.from(group.children, child => boxOf(child as HTMLElement, canvas)) as [Box, Box]
  const right = first.x + first.width
  const bottom = first.y + first.height
  return second.y >= bottom
    // Stacked. The space beside the shorter first option is empty.
    ? { arrow: { x: right + 8, y: second.y - 24 }, word: 'right' }
    : { arrow: { x: (right + second.x) / 2 - 8, y: bottom - 6 }, word: 'below' }
}

export function spotOn(target: HTMLElement, canvas: HTMLElement, gesture: Gesture): Omit<Spot, 'travels'> {
  const name = target.dataset.target!
  const box = gesture === 'read' ? wordsOf(target, canvas) : boxOf(target, canvas)
  const radius = getComputedStyle(target).borderRadius
  const corners = radius === '0px' ? undefined : radius
  if (name === 'access-options') return { target: name, box, corners, ...between(target, canvas) }
  // After the words it reads, so short ones stay legible, or on the control it uses.
  const along = gesture === 'read' ? box.width : box.width * 0.6
  const arrow = { x: box.x + Math.min(along, 260), y: box.y + box.height * 0.6 }
  return { target: name, box, corners, arrow, word: arrow.x + wordReach > canvas.clientWidth ? 'left' : 'below' }
}

/** The agent's arrow, a word for what it is doing, and a mark on what it reads or clicks. */
export function AgentCursor({ spot, gesture }: { spot: Spot; gesture: Gesture }) {
  const { box, arrow } = spot
  return (
    <div className={styles.layer} aria-hidden="true">
      <div key={spot.target} className={gesture === 'read' ? styles.tint : styles.ring}
        data-group={spot.target === 'access-options' || undefined}
        style={{ left: box.x, top: box.y, width: box.width, height: box.height,
          borderRadius: gesture === 'read' ? undefined : spot.corners }} />
      <div className={styles.cursor} data-agent-cursor={gesture}
        style={{ transform: `translate(${arrow.x}px, ${arrow.y}px)` }}>
        {gesture === 'click' && <i key={spot.target} className={styles.ripple} />}
        <img src={agentCursor} alt="" data-clicks={gesture === 'click' || undefined} />
        <span key={'word ' + spot.target} className={styles.word} data-side={spot.word}>{words[gesture]}</span>
      </div>
    </div>
  )
}
