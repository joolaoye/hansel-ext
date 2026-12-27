import { useId, useState, type ReactNode, type Ref } from 'react'
import { Arrow } from './Disclosure'
import { Fold } from './Fold'
import styles from './TraceRow.module.css'

/** One card of rows, for the live activity and for All Steps. */
export function TraceList({ live, children }: { live?: boolean; children: ReactNode }) {
  return <div className={styles.list} aria-live={live ? 'polite' : undefined}>{children}</div>
}

/**
 * The action, then its arrow. Only what the run reports is added: a failure, a
 * detail or a step number. Everything else waits in `children`, which fold open.
 */
export function TraceRow({ label, failed, detail, number, active, open, instant, buttonRef, onToggle, children }: {
  label: string; failed?: boolean; detail?: string | null; number?: number; active?: boolean
  open: boolean
  /** A link opened the row and scrolls to it, so it needs its full height at once. */
  instant?: boolean
  buttonRef?: Ref<HTMLButtonElement>
  onToggle: () => void
  children: ReactNode
}) {
  const id = useId()
  // A row that is already open when its tab is shown does not unfold again.
  const [toggled, setToggled] = useState(false)
  // The no-break space keeps the arrow on the last word's line.
  const arrow = <span className={styles.arrow}>{'\u00a0'}<Arrow open={open} /></span>
  return (
    <div className={styles.item}>
      <button ref={buttonRef} type="button" className={styles.row} data-active={active || undefined}
        aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => {
          setToggled(true)
          onToggle()
        }}>
        <span className={styles.text}>
          <span className={styles.label}>{label}</span>
          {failed || detail
            ? <>{' '}<span className={styles.status}>{failed && <strong>Failed</strong>}{failed && detail && ' '}{detail}{arrow}</span></>
            : arrow}
        </span>
        {number !== undefined && <>{' '}<span className={styles.number}>{number}</span></>}
      </button>
      <Fold open={open} instant={instant || !toggled}>
        <div id={id} className={styles.details}>{children}</div>
      </Fold>
    </div>
  )
}
