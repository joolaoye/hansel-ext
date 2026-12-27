import { useEffect, useState } from 'react'
import { IconButton } from '../foundation/controls'
import browserControls from '../foundation/assets/browser-controls.svg'
import close from '../foundation/assets/close.svg'
import globe from '../foundation/assets/globe.svg'
import { timing } from '../chat/timing'
import type { LiveView } from '../chat/turn'
import type { PageView } from '../contracts'
import { LivePage } from './LivePage'
import styles from './LivePanel.module.css'

/** `view` is null when the panel is closed. The last page stays while it slides away. */
export function LivePanel({ view, PageView, onHide }: {
  view: LiveView | null; PageView: PageView; onHide: () => void
}) {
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
        <div className={styles.inner} role="region" aria-label="Live browser">
          <div className={styles.header}>
            <div className={styles.tab}><img src={globe} alt="" /><span>{shown.tabName}</span></div>
            <span className={styles.step}>Step {shown.stepId}</span>
            <IconButton label="Hide panel" icon={close} onClick={onHide} />
          </div>
          <div className={styles.addressBar}>
            <img src={browserControls} alt="" />
            <div className={styles.address}>{shown.address}</div>
          </div>
          <div className={styles.page}><LivePage view={shown} PageView={PageView} /></div>
          {shown.action.note && <div className={styles.note}>{shown.action.note}</div>}
        </div>
      )}
    </div>
  )
}
