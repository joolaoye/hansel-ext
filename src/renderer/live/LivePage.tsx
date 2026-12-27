import type { PageView } from '../contracts'
import type { LiveView } from '../chat/turn'
import styles from './LivePage.module.css'

/** Fades in each page as it loads, under a load bar. */
export function LivePage({ view, PageView, barClass = '' }: {
  view: LiveView; PageView: PageView; barClass?: string
}) {
  const { frame } = view.action
  return (
    <div key={view.address} className={styles.page}>
      <div className={styles.loaded}>
        <PageView live frame={frame} cursor={frame.kind === 'page' ? frame.target : null} />
      </div>
      <div className={styles.bar + ' ' + barClass} aria-hidden="true" />
    </div>
  )
}
