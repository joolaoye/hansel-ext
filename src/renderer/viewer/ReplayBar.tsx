import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Dispatch } from 'react'
import type { ViewerAction, ViewerState } from '../../shared/replay'
import type { StepRecord } from '../../shared/run'
import { IconButton } from '../foundation/controls'
import { Icon } from '../foundation/Icon'
import pauseIcon from '../foundation/assets/pause.svg'
import playIcon from '../foundation/assets/play.svg'
import styles from './ReplayBar.module.css'

/** Below the page: the replay controls, or a note when there is nothing to replay. */
export function ReplayBar({ step, state, dispatch }: {
  step: StepRecord; state: ViewerState; dispatch: Dispatch<ViewerAction>
}) {
  const { actions } = step
  const { replay } = state
  if (state.exploration) return <div className={styles.note}>You changed this page. The recorded run is unchanged.</div>
  if (actions.length === 0) return <div className={styles.note}>No actions were captured for this attempt.</div>

  const { phase } = replay
  const status = phase === 'initial'
    ? `${actions.length} ${actions.length === 1 ? 'action' : 'actions'} recorded`
    : actions[replay.index]?.label ?? ''
  return (
    <div className={styles.bar}>
      <button type="button" className={styles.replay}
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
      <span className={styles.status} role="status">{status}</span>
    </div>
  )
}
