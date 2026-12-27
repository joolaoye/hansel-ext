import { Globe } from 'lucide-react'
import type { Ref } from 'react'
import { Icon } from '../foundation/Icon'
import type { PageView } from '../contracts'
import type { LiveView } from '../chat/turn'
import { LivePage } from './LivePage'
import styles from './PreviewCard.module.css'

/** `view` is null while the browser opens. */
export function PreviewCard({ view, panelShown, PageView, onTogglePanel, footerRef }: {
  view: LiveView | null
  panelShown: boolean
  PageView: PageView
  onTogglePanel: () => void
  footerRef: Ref<HTMLButtonElement>
}) {
  return (
    <div className={styles.card} data-large={(view && !panelShown) || undefined}>
      <div className={styles.page}>
        {/* A picture of the panel's page. Nothing in it takes focus or is read out twice. */}
        {view
          ? <div className={styles.scaled} inert>
              <LivePage view={view} PageView={PageView} barClass={styles.loadBar} />
            </div>
          : <div className={styles.skeleton} aria-hidden="true"><i /><i /><i /><i /></div>}
      </div>
      <button ref={footerRef} type="button" className={styles.footer} disabled={!view} onClick={onTogglePanel}>
        <Icon icon={Globe} size={14} />
        <span className={styles.name}>{view ? view.tabName : 'Opening browser'}</span>{' '}
        {view && <span className={styles.toggle}>{panelShown ? 'Hide panel' : 'Show panel'}</span>}
      </button>
    </div>
  )
}
