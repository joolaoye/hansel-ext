import { File } from 'lucide-react'
import { useState, type ReactNode, type Ref } from 'react'
import { counts, type Citation, type RunRecord } from '../../shared/run'
import type { PageView } from '../contracts'
import { Icon } from '../foundation/Icon'
import { PreviewCard } from '../live/PreviewCard'
import { activityRows } from './activity'
import { ActivityTrace } from './ActivityTrace'
import { DisclosureTrigger, Spinner } from './Disclosure'
import { Fold } from './Fold'
import { ResponseActions } from './ResponseActions'
import styles from './Turn.module.css'
import type { Turn } from './turn'

const stoppedNote = 'You stopped this response.'
// Not approved wording. Flagged for review.
const followUpNote = 'Follow-up messages are not answered in this prototype.'

/** What the conversation around a turn provides. */
export interface TurnContext {
  readonly PageView: PageView
  readonly panel: boolean
  readonly onTogglePanel: () => void
  /** Takes the focus when the panel closes itself. */
  readonly previewFooter: Ref<HTMLButtonElement>
  /** The reader opened something, so the page should stay where it is. */
  readonly onHold: () => void
  readonly viewerOpen: boolean
  readonly onToggleViewer: () => void
  readonly onCitation: (citation: Citation) => void
  readonly renderRunCard: () => ReactNode
  readonly onReply: (text: string) => void
}

export function TurnView({ turn, ...context }: TurnContext & { turn: Turn }) {
  const { text, quote, files, phase, acknowledgment, run } = turn
  const browsing = phase === 'opening' || phase === 'running' || phase === 'folding'
  return (
    <div className={styles.turn}>
      <div className={styles.prompt}>
        {files.length > 0 && (
          <ul className={styles.files} aria-label="Attached files">
            {files.map((name, index) => <li key={index}><Icon icon={File} size={14} /><span>{name}</span></li>)}
          </ul>
        )}
        {quote !== null && <p className={styles.quote}>Replying to “{quote}”</p>}
        <p className={styles.text}>{text}</p>
      </div>
      {phase !== 'note' && (
        <div aria-live="polite">
          {acknowledgment !== null && <p className={styles.acknowledgment}>{acknowledgment}</p>}
        </div>
      )}
      {phase === 'thinking' && <div className={styles.thinking} role="status"><Spinner />Thinking</div>}
      {(browsing || (phase === 'stopped' && turn.live)) && <Browsing turn={turn} {...context} />}
      {phase === 'done' && run && <Response run={run} {...context} />}
      {(phase === 'stopped' || phase === 'note') && (
        <p className={styles.note} role="status">{phase === 'stopped' ? stoppedNote : followUpNote}</p>
      )}
    </div>
  )
}

function Browsing({ turn, PageView, panel, onTogglePanel, previewFooter, onHold }: TurnContext & { turn: Turn }) {
  const { phase, live } = turn
  const [open, setOpen] = useState(false)
  const stopped = phase === 'stopped'
  return (
    <div className={styles.browsing}>
      <DisclosureTrigger open={open} busy={!stopped} onClick={() => {
        if (!open) onHold()
        setOpen(!open)
      }}>
        {stopped ? 'Used browser' : 'Using browser'}
      </DisclosureTrigger>
      <Fold open={open && phase !== 'folding'}>
        <div className={styles.trace}><ActivityTrace rows={activityRows(turn)} onOpenRow={onHold} /></div>
      </Fold>
      <Fold open={phase === 'opening' || phase === 'running'}>
        <div className={styles.preview}>
          <PreviewCard view={live} panelShown={panel} PageView={PageView} onTogglePanel={onTogglePanel}
            footerRef={previewFooter} />
        </div>
      </Fold>
    </div>
  )
}

function Response({ run, viewerOpen, onToggleViewer, onCitation, renderRunCard, onHold, onReply }: TurnContext & {
  run: RunRecord
}) {
  const { pages, failures } = counts(run)
  // A citation scrolls to a step inside the card, so the card must have its full height at once.
  const [instant, setInstant] = useState(false)
  return (
    <>
      <div className={styles.summary}>
        <DisclosureTrigger open={viewerOpen} onClick={() => {
          setInstant(false)
          onHold()
          onToggleViewer()
        }}>
          Visited {pages} pages, <strong>{failures} failed {failures === 1 ? 'attempt' : 'attempts'}</strong>
        </DisclosureTrigger>
      </div>
      <div className={styles.run}>
        <Fold open={viewerOpen} instant={instant}>
          <div className={styles.card}>{renderRunCard()}</div>
        </Fold>
      </div>
      <div className={styles.response}>
        {run.claims.map(({ text, citation }, index) => (
          <span key={index} className={styles.claim}>
            {text}
            <button type="button" aria-label={'Citation ' + (index + 1)} onClick={() => {
              setInstant(true)
              onHold()
              onCitation(citation)
            }}>
              {index + 1}
            </button>
          </span>
        ))}
      </div>
      <ResponseActions text={run.claims.map(claim => claim.text).join(' ')} onReply={onReply} />
    </>
  )
}
