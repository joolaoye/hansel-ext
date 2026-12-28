import { ChevronLeft, ChevronRight, Globe, RotateCw, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { timing } from '../chat/timing'
import { IconButton } from './controls'
import { Icon } from './Icon'
import styles from './SidePanel.module.css'

export interface SidePanelView {
  readonly siteName: string
  readonly address: string
  readonly page: ReactNode
  /** Beside the close button. */
  readonly status?: ReactNode
  readonly footer?: ReactNode
}

/** A browser beside the chat. `view` is null when it is closed. The last page stays while it slides away. */
export function SidePanel({ label, view, onHide }: { label: string; view: SidePanelView | null; onHide: () => void }) {
  const [shown, setShown] = useState(view)
  if (view && view !== shown) setShown(view)
  const open = view !== null
  useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setShown(null), timing.panelUnmount)
    return () => clearTimeout(timer)
  }, [open])
  return (
    <div className={styles.panel} data-open={open || undefined} inert={!open}>
      {shown && (
        <div className={styles.inner} role="region" aria-label={label}>
          <div className={styles.header}>
            <div className={styles.tab}><Icon icon={Globe} size={14} /><span>{shown.siteName}</span></div>
            <div className={styles.status}>{shown.status}</div>
            <IconButton label="Hide panel" icon={<Icon icon={X} />} onClick={onHide} />
          </div>
          <div className={styles.addressBar}>
            <span className={styles.controls}>
              <Icon icon={ChevronLeft} />
              <Icon icon={ChevronRight} />
              <Icon icon={RotateCw} size={14} />
            </span>
            <div className={styles.address}>{shown.address}</div>
          </div>
          <div className={styles.page}>{shown.page}</div>
          {shown.footer && <div className={styles.footer}>{shown.footer}</div>}
        </div>
      )}
    </div>
  )
}
