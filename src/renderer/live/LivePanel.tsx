import type { LiveView } from '../chat/turn'
import type { PageView } from '../contracts'
import { SidePanel } from '../foundation/SidePanel'
import { LivePage } from './LivePage'
import styles from './LivePanel.module.css'

/** The browser during a run. `view` is null when the panel is closed. */
export function LivePanel({ view, PageView, onHide }: {
  view: LiveView | null; PageView: PageView; onHide: () => void
}) {
  return (
    <SidePanel label="Live browser" onHide={onHide} view={view && {
      siteName: view.tabName, address: view.address,
      page: <LivePage view={view} PageView={PageView} />,
      footer: view.action.note && <div className={styles.note}>{view.action.note}</div>
    }} />
  )
}
