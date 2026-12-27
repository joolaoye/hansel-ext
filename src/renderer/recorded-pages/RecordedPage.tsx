import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import type { PageViewProps } from '../contracts'
import type { PageSnapshot } from '../../shared/run'
import chartAxis from '../foundation/assets/chart-axis.svg'
import chartDammed from '../foundation/assets/chart-dammed.svg'
import chartUndammed from '../foundation/assets/chart-undammed.svg'
import { AgentCursor, spotOn } from './AgentCursor'
import type { Spot } from './AgentCursor'
import styles from './RecordedPage.module.css'

type Of<K extends PageSnapshot['kind']> = Extract<PageSnapshot, { kind: K }>

/** Tags an element the recording can point to, and says whether it is ringed or being clicked. */
type Mark = (target: string) => { 'data-target': string; 'data-ringed'?: true; 'data-clicked'?: true }
/** Props that make a control act during exploration, or leave it inert. */
type Use = (control: string, value: string) => Pick<ComponentProps<'button'>, 'onClick' | 'tabIndex'>

function ReadingList({ page, mark }: { page: Of<'list'>; mark: Mark }) {
  return (
    <div className={styles.list}>
      <h1 className={styles.docTitle} {...mark('heading')}>{page.title}</h1>
      <ol {...mark('titles')}>
        {page.rows.map(({ title, author }, i) => (
          <li key={title} {...mark('row-' + (i + 1))}><span>{i + 1}</span><span>{title}</span><span>{author}</span></li>
        ))}
      </ol>
    </div>
  )
}

function DriveFolder({ page, mark }: { page: Of<'drive'>; mark: Mark }) {
  return (
    <div className={styles.drive}>
      <div className={styles.driveTitle}>
        <h1 className={styles.docTitle} {...mark('heading')}>{page.title}</h1>
        <span {...mark('count')}>{page.count}</span>
      </div>
      <div className={styles.columns}><span>Name, A to Z</span><span>Size</span></div>
      <ul {...mark('filenames')}>
        {page.files.map(({ name, size }) => <li key={name}><span>{name}</span><span>{size}</span></li>)}
      </ul>
    </div>
  )
}

function SearchResults({ page, mark }: { page: Of<'search'>; mark: Mark }) {
  return (
    <div className={styles.search}>
      <div className={styles.query} {...mark('query')}>{page.query}</div>
      {page.results.map(({ site, title }) => (
        <div key={site} className={styles.result}><span>{site}</span><strong>{title}</strong></div>
      ))}
    </div>
  )
}

function Publisher({ name, volume, children }: { name: string; volume: string; children: ReactNode }) {
  return (
    <div className={styles.publisher}>
      <div className={styles.masthead}><strong>{name}</strong><span>{volume}</span></div>
      <div className={styles.body}>{children}</div>
    </div>
  )
}

function Paper({ page, mark }: { page: Of<'paper'>; mark: Mark }) {
  return (
    <div className={styles.publisher} data-journal={page.journal}>
      <div className={styles.journal}><strong>{page.journal}</strong></div>
      <div className={styles.body}>
        <p className={styles.meta}>{page.author}</p>
        <h1 className={styles.heading} {...mark('heading')}>{page.heading}</h1>
        <div className={styles.access}><span className={styles.primary} {...mark('download')}>Download PDF</span></div>
        <p className={styles.paperText}>{page.body}</p>
      </div>
    </div>
  )
}

function Issue({ page, mark }: { page: Of<'issue'>; mark: Mark }) {
  return (
    <Publisher name={page.title} volume={page.volume}>
      <h1 className={styles.issueHeading} {...mark('heading')}>{page.heading}</h1>
      <ul className={styles.contents}>
        {page.contents.map(entry => entry === page.linked
          ? <li key={entry}><strong {...mark('slow-water')}>{entry}</strong></li>
          : <li key={entry}>{entry}</li>)}
      </ul>
    </Publisher>
  )
}

function Article({ page, mark, use, controls }: {
  page: Of<'article'>; mark: Mark; use: Use; controls: PageViewProps['controls']
}) {
  const shown = { ...page.controls, ...controls }
  const organization = shown.organization
  return (
    <Publisher name={page.title} volume={page.volume}>
      <p className={styles.meta}>{page.type}</p>
      <h1 className={styles.heading} {...mark('heading')}>{page.heading}</h1>
      <p className={styles.authors}>{page.authors}</p>
      <div className={styles.access} {...mark('access-options')}>
        <button type="button" className={styles.primary} {...mark('download')} {...use('download', 'notice')}>
          Download PDF
        </button>
        <button type="button" className={styles.secondary} aria-expanded={!!organization}
          {...mark('organization')} {...use('organization', 'open')}>
          Access through your organization
        </button>
      </div>
      {shown.download === 'notice' && (
        <p className={styles.notice} role="status">Downloads are off in this viewer.</p>
      )}
      {organization && (
        <div className={styles.organizations}>
          <h2>Find your organization</h2>
          <div>
            {page.organizations.map(name => (
              <button key={name} type="button" aria-pressed={organization === name} {...use('organization', name)}>
                {name}
              </button>
            ))}
          </div>
          {organization !== 'open' && (
            <p className={styles.notice} role="status">
              This viewer doesn’t connect to a real sign-in, so the page stops here.
            </p>
          )}
        </div>
      )}
      <div className={styles.tabs}>
        {['Abstract', 'References'].map(tab => (
          <button key={tab} type="button" aria-pressed={shown.tab === tab} {...use('tab', tab)}>{tab}</button>
        ))}
      </div>
      {shown.tab === 'References' ? (
        <ol className={styles.references}>{page.references.map(entry => <li key={entry}>{entry}</li>)}</ol>
      ) : (
        <>
          <p className={styles.abstract}>{page.abstract}</p>
          <figure>
            <div className={styles.chart} aria-hidden="true">
              <img className={styles.axis} src={chartAxis} alt="" />
              <img className={styles.undammed} src={chartUndammed} alt="" />
              <img className={styles.dammed} src={chartDammed} alt="" />
              <span>Undammed</span><span>Dammed</span><span>April</span><span>July</span><span>October</span>
            </div>
            <figcaption>{page.caption}</figcaption>
          </figure>
        </>
      )}
    </Publisher>
  )
}

export function RecordedPage({ frame, live, highlights, cursor, controls, onControl, enlarged }: PageViewProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const [spot, setSpot] = useState<Spot | null>(null)
  const page = frame.kind === 'page' ? frame.page : null
  const address = page?.address
  const gesture = (frame.kind === 'page' && frame.gesture) || 'read'

  const place = useCallback(() => {
    const target = cursor && canvas.current?.querySelector<HTMLElement>('[data-target="' + CSS.escape(cursor) + '"]')
    if (!target) return setSpot(null)
    const next = spotOn(target, canvas.current!, gesture)
    // Resizing places the arrow again without a new trip.
    setSpot(last => ({ ...next, travels: last?.target === next.target ? last.travels : !!last }))
    const top = next.box.y
    return { top, bottom: top + next.box.height }
  }, [cursor, address, gesture])

  useLayoutEffect(() => { scroller.current!.scrollTop = 0 }, [address])

  // Only this container scrolls, so the conversation around it stays still.
  useLayoutEffect(() => {
    const target = place()
    const view = scroller.current!
    if (!target) return
    if (target.top < view.scrollTop) view.scrollTop = target.top - 24
    else if (target.bottom > view.scrollTop + view.clientHeight) {
      view.scrollTop = Math.min(target.bottom - view.clientHeight + 24, target.top)
    }
  }, [place, enlarged])

  useEffect(() => {
    const observer = new ResizeObserver(() => { place() })
    observer.observe(canvas.current!)
    return () => observer.disconnect()
  }, [place])

  const mark: Mark = target => ({
    'data-target': target,
    'data-ringed': highlights?.includes(target) || undefined,
    'data-clicked': (spot?.target === target && gesture === 'click') || undefined
  })
  const use: Use = (control, value) => onControl && !live
    ? { onClick: () => onControl(control, value) }
    : { tabIndex: -1 }

  return (
    <div ref={scroller} className={styles.scroller} data-enlarged={enlarged || undefined}
      data-usable={(onControl && !live) || undefined}
      role="region" aria-label={page?.title ?? 'Recorded result'} tabIndex={0}>
      <div ref={canvas} className={styles.canvas} data-travels={spot?.travels || undefined}>
        {frame.kind === 'result' && (live ? (
          <div className={styles.raw}>{frame.result.response}<br />{frame.result.message}</div>
        ) : (
          <div className={styles.refused}>
            <strong>Failed</strong>
            <h1>The PDF request was refused</h1>
            <div>{frame.result.response}<br />{frame.result.message}</div>
            <p>No page was captured after this request.</p>
          </div>
        ))}
        {page?.kind === 'list' && <ReadingList page={page} mark={mark} />}
        {page?.kind === 'drive' && <DriveFolder page={page} mark={mark} />}
        {page?.kind === 'search' && <SearchResults page={page} mark={mark} />}
        {page?.kind === 'paper' && <Paper page={page} mark={mark} />}
        {page?.kind === 'issue' && <Issue page={page} mark={mark} />}
        {page?.kind === 'article' && <Article page={page} mark={mark} use={use} controls={controls} />}
        {spot && <AgentCursor spot={spot} gesture={gesture} />}
      </div>
    </div>
  )
}
