import type { Dispatch } from 'react'
import type { ViewerAction } from '../../shared/replay'
import { TextButton } from '../foundation/controls'
import styles from './ViewerLabel.module.css'

/** Says whose page this is. `recorded` names it until the person changes something. */
export function ViewerLabel({ exploring, recorded }: { exploring: boolean; recorded?: string }) {
  return (
    <span role="status" className={styles.label} data-exploring={exploring || undefined}>
      {exploring ? 'Your exploration' : recorded}
    </span>
  )
}

export function ResetButton({ dispatch }: { dispatch: Dispatch<ViewerAction> }) {
  return (
    <TextButton className={styles.reset} onClick={() => dispatch({ type: 'reset' })}>Reset to agent’s view</TextButton>
  )
}
