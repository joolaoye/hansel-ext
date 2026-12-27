import { useState } from 'react'
import { DetailPanel } from '../foundation/controls'
import type { ActivityRow } from './activity'
import styles from './ActivityTrace.module.css'
import { TraceList, TraceRow } from './TraceRow'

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
    <div className={styles.trace}>
      <TraceList live>
        {rows.map(({ key, label, active, failed, detail, panel }) => (
          <TraceRow key={key} label={label} active={active} failed={failed} detail={detail}
            open={open.has(key)} onToggle={() => toggle(key)}>
            {/* Nothing to list until the first paper is saved. */}
            {panel.length > 0 && <DetailPanel rows={panel} />}
          </TraceRow>
        ))}
      </TraceList>
    </div>
  )
}
