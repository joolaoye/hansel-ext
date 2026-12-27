import { useState } from 'react'
import { DetailPanel } from '../foundation/controls'
import type { ActivityRow } from './activity'
import styles from './ActivityTrace.module.css'
import { Arrow } from './Disclosure'
import { Fold } from './Fold'

export function ActivityTrace({ rows, onOpenRow }: { rows: readonly ActivityRow[]; onOpenRow: () => void }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set())
  function toggle(key: number) {
    const next = new Set(open)
    if (!next.delete(key)) {
      next.add(key)
      onOpenRow()
    }
    setOpen(next)
  }
  return (
    <div className={styles.trace} aria-live="polite">
      {rows.map(({ key, label, active, failed, detail, panel }) => (
        <div key={key} className={styles.item}>
          <button type="button" className={styles.row} data-active={active || undefined}
            aria-expanded={open.has(key)} onClick={() => toggle(key)}>
            <span className={styles.action}>{label}</span>{' '}
            <span className={styles.outcome}>
              {failed && <><strong>Failed</strong>{' '}</>}
              {detail && <span>{detail}</span>}
            </span>
            <span className={styles.arrow}><Arrow open={open.has(key)} /></span>
          </button>
          {/* Nothing to list until the first paper is saved. */}
          <Fold open={open.has(key) && panel.length > 0}>
            <div className={styles.details}><DetailPanel rows={panel} /></div>
          </Fold>
        </div>
      ))}
    </div>
  )
}
