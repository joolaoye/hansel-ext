import { counts, type RunRecord } from '../../shared/run'
import styles from './FoundationPreview.module.css'
import compose from './assets/compose.svg'
import search from './assets/search.svg'
import sidebar from './assets/sidebar.svg'
import chevron from './assets/chevron-right.svg'
import copy from './assets/copy.svg'
import reply from './assets/reply.svg'
import plus from './assets/plus.svg'
import send from './assets/arrow-up.svg'

const title = 'Save eight papers to Drive'

// Static composition for reviewing the foundation before integrating the runner.
// Only the input is focusable, to check resting, typed and keyboard-focus styles.
export function FoundationPreview({ run }: { run: RunRecord }) {
  const { pages, failures } = counts(run)
  return (
    <div className={styles.shell}>
      <aside aria-label="Chats">
        <div><img src={compose} alt="" />New chat</div>
        <div><img src={search} alt="" />Search</div>
        <h2>Recents</h2>
        <div aria-current="page">{title}</div>
        <div>Renew library books</div>
        <div>Book a campsite for May</div>
        <div>Find a used tripod</div>
      </aside>
      <main>
        <header><span><img src={sidebar} alt="" /></span>{title}</header>
        <section aria-label="Conversation">
          <div className={styles.column}>
            <div className={styles.prompt}>{run.prompt}</div>
            <div>{run.acknowledgment}</div>
            <div className={styles.summary}>
              <span>Visited {pages} pages, <strong>{failures} failed {failures === 1 ? 'attempt' : 'attempts'}</strong></span>
              <img src={chevron} alt="" />
            </div>
            <div className={styles.answer}>
              {run.claims.map(({ text, citation }, i) => (
                <span key={citation.stepId}>{i > 0 && ' '}{text}<sup>{i + 1}</sup></span>
              ))}
            </div>
            <div className={styles.actions}>
              <span><img src={copy} alt="" /></span>
              <span><img src={reply} alt="" /></span>
            </div>
          </div>
        </section>
        <footer>
          <div className={styles.composer}>
            <span><img src={plus} alt="" /></span>
            <input aria-label="Ask a follow-up" placeholder="Ask a follow-up" />
            <span><img src={send} alt="" /></span>
          </div>
        </footer>
      </main>
    </div>
  )
}
