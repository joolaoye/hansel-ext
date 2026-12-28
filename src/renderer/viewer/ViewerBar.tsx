import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { useEffect, useRef, type Dispatch } from 'react'
import type { ViewerAction, ViewerState } from '../../shared/replay'
import type { StepRecord } from '../../shared/run'
import { IconButton } from '../foundation/controls'
import { Icon } from '../foundation/Icon'
import pauseIcon from '../foundation/assets/pause.svg'
import playIcon from '../foundation/assets/play.svg'
import styles from './ViewerBar.module.css'

/**
 * The card under the page. It replays the agent's actions until the person
 * changes something, then names their exploration and offers the way back.
 */
export function ViewerBar({ step: { actions }, state, dispatch }: {
  step: StepRecord; state: ViewerState; dispatch: Dispatch<ViewerAction>
}) {
  const { replay } = state
  const { phase } = replay
  const exploring = state.exploration !== null
  const replayButton = useRef<HTMLButtonElement>(null)
  const wasReset = useRef(false)

  // Reset removes its own button, so the focus moves to the controls that replace it.
  useEffect(() => {
    if (!exploring && wasReset.current) replayButton.current?.focus()
    wasReset.current = false
  }, [exploring])

  const status = phase === 'initial'
    ? `${actions.length} ${actions.length === 1 ? 'action' : 'actions'} recorded`
    : actions[replay.index]?.label
  return (
    <div className={styles.area}>
      <div className={styles.bar} data-exploring={exploring || undefined}>
        {!exploring && actions.length > 0 && (
          <div className={styles.controls}>
            <button ref={replayButton} type="button" className={styles.replay}
              onClick={() => dispatch({ type: phase === 'playing' ? 'pause' : 'play' })}>
              <img src={phase === 'playing' ? pauseIcon : playIcon} alt="" />
              <span>{phase === 'playing' ? 'Pause' : phase === 'paused' ? 'Resume' : 'Replay actions'}</span>
            </button>
            <IconButton label="Previous action" icon={<Icon icon={ChevronLeft} />} onClick={() => dispatch({ type: 'previous' })} />
            <IconButton label="Next action" icon={<Icon icon={ChevronRight} />} onClick={() => dispatch({ type: 'next' })} />
            <div className={styles.ticks} aria-hidden="true">
              {actions.map((action, index) => (
                <span key={index} data-played={phase === 'initial' || phase === 'finished' || index <= replay.index || undefined} />
              ))}
            </div>
          </div>
        )}
        {/* One element in every state, so each change is announced. */}
        <span className={styles.status} role="status">
          {exploring
            ? <><strong>Your exploration</strong> <span>The recorded run is unchanged.</span></>
            : actions.length > 0 ? status : 'No actions were captured for this attempt.'}
        </span>
        {exploring && (
          <button type="button" className={styles.reset} onClick={() => {
            wasReset.current = true
            dispatch({ type: 'reset' })
          }}>
            <Icon icon={RotateCcw} size={14} />Reset to agent’s view
          </button>
        )}
      </div>
    </div>
  )
}
