import type { ReactNode } from 'react'
import styles from './Tooltip.module.css'

/** Shows on hover and keyboard focus. The control already has the same name, so this is hidden from it. */
export function Tooltip({ label, side, pinned, hidden, children }: {
  label: string; side: 'above' | 'below'; pinned?: boolean; hidden?: boolean; children: ReactNode
}) {
  return (
    <span className={styles.anchor}>
      {children}
      {!hidden && (
        <span className={styles.tip} data-side={side} data-pinned={pinned || undefined} aria-hidden="true">{label}</span>
      )}
    </span>
  )
}
