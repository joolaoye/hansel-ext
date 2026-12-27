import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PageViewProps } from '../contracts'
import type { PageSnapshot } from '../../shared/run'
import agentCursor from '../foundation/assets/agent-cursor.svg'
import chartAxis from '../foundation/assets/chart-axis.svg'
import chartDammed from '../foundation/assets/chart-dammed.svg'
import chartUndammed from '../foundation/assets/chart-undammed.svg'
import styles from './RecordedPage.module.css'

const JOURNAL_COLOR: Readonly<Record<string, string>> = {
  'Flood Review': 'var(--color-content-journal-flood-review)',
  'Meadow Journal': 'var(--color-content-journal-meadow-journal)',
  'Sediment Letters': 'var(--color-content-journal-sediment-letters)',
  'Groundwater Notes': 'var(--color-content-journal-groundwater-notes)',
  'Stream Repair': 'var(--color-content-journal-stream-repair)',
  'Cold Water': 'var(--color-content-journal-cold-water)',
  'Fish Passage': 'var(--color-content-journal-fish-passage)'
}

function journalStyle(journal: string): CSSProperties | undefined {
  const color = JOURNAL_COLOR[journal]
  if (!color) return undefined
  return { '--journal-color': color } as CSSProperties
}

function escapeAttr(value: string): string {
  return value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')
}

function isHighlighted(highlights: readonly string[] | undefined, target: string): boolean {
  return Boolean(highlights && highlights.includes(target))
}

function renderSnapshot(
  page: PageSnapshot,
  props: {
    highlights?: readonly string[]
    controls?: PageViewProps['controls']
    onControl?: PageViewProps['onControl']
    live?: boolean
  }
) {
  const { highlights, controls, onControl, live } = props
  const interactive = Boolean(onControl) && !live

  switch (page.kind) {
    case 'list':
      return (
        <div className={styles.listPage}>
          <h1 className={styles.docHeading} data-target="heading">{page.title}</h1>
          <div className={`${styles.listRows} ${isHighlighted(highlights, 'titles') ? styles.ringTight : ''}`} data-target="titles">
            {page.rows.map((row, index) => {
              const target = `row-${index + 1}`
              return (
                <div
                  key={target}
                  data-target={target}
                  className={`${styles.listRow} ${isHighlighted(highlights, target) ? styles.ringTight : ''}`}
                >
                  <span className={styles.listIndex}>{index + 1}</span>
                  <span className={styles.listTitle}>{row.title}</span>
                  <span className={styles.listAuthor}>{row.author}</span>
                </div>
              )
            })}
          </div>
        </div>
      )

    case 'drive':
      return (
        <div className={styles.drivePage}>
          <div className={styles.driveHeader}>
            <h1 className={styles.docHeading} data-target="heading">{page.title}</h1>
            <span
              data-target="count"
              className={`${styles.driveCount} ${isHighlighted(highlights, 'count') ? styles.ringTight : ''}`}
            >
              {page.count}
            </span>
          </div>
          <div
            data-target="filenames"
            className={`${styles.driveTable} ${isHighlighted(highlights, 'filenames') ? styles.ringTight : ''}`}
          >
            {page.files.map(file => (
              <div key={file.name} className={styles.driveRow}>
                <span className={styles.driveName}>{file.name}</span>
                <span className={styles.driveSize}>{file.size}</span>
              </div>
            ))}
          </div>
        </div>
      )

    case 'search':
      return (
        <div className={styles.searchPage}>
          <div className={styles.searchBar} data-target="query">{page.query}</div>
          <div className={styles.searchResults}>
            {page.results.map(result => (
              <div key={`${result.site}-${result.title}`} className={styles.searchItem}>
                <span className={styles.searchSite}>{result.site}</span>
                <span className={styles.searchTitle}>{result.title}</span>
              </div>
            ))}
          </div>
        </div>
      )

    case 'paper':
      return (
        <div className={styles.publisherPage} style={journalStyle(page.journal)}>
          <div className={styles.publisherBanner}>
            <span className={styles.publisherBrand}>{page.journal}</span>
          </div>
          <div className={styles.publisherBody}>
            <div className={styles.publisherMeta}>{page.author}</div>
            <h1 className={styles.publisherHeading} data-target="heading">{page.heading}</h1>
            <p className={styles.publisherText}>{page.body}</p>
            <span className={styles.paperDownload} data-target="download">Download PDF</span>
          </div>
        </div>
      )

    case 'issue':
      return (
        <div className={styles.publisherPage}>
          <div className={styles.publisherBanner}>
            <span className={styles.publisherBrand}>{page.title}</span>
            <span className={styles.publisherVolume}>{page.volume}</span>
          </div>
          <div className={styles.publisherBody}>
            <h1 className={styles.publisherHeading} data-target="heading">{page.volume}</h1>
            <ul className={styles.issueList}>
              {page.contents.map(item => {
                const isLinked = item === page.linked
                return (
                  <li key={item} className={styles.issueItem}>
                    {isLinked ? (
                      <span className={styles.issueLink} data-target="slow-water">{item}</span>
                    ) : (
                      <span>{item}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      )

    case 'article': {
      const effective = { ...page.controls, ...controls }
      const activeTab = effective.tab === 'References' ? 'References' : 'Abstract'
      const downloadState = effective.download
      const orgState = effective.organization

      return (
        <div className={styles.publisherPage}>
          <div className={styles.publisherBanner}>
            <span className={styles.publisherBrand}>{page.title}</span>
            <span className={styles.publisherVolume}>{page.volume}</span>
          </div>
          <div className={styles.publisherBody}>
            <div className={styles.publisherMeta}>{page.type}</div>
            <h1 className={styles.publisherHeading} data-target="heading">{page.heading}</h1>
            <p className={styles.publisherAuthors}>{page.authors}</p>

            <div
              data-target="access-options"
              className={`${styles.accessGroup} ${isHighlighted(highlights, 'access-options') ? styles.ringButton : ''}`}
            >
              <button
                type="button"
                data-target="download"
                data-inert={!interactive || undefined}
                tabIndex={interactive ? undefined : -1}
                className={`${styles.articlePrimaryBtn} ${isHighlighted(highlights, 'download') ? styles.ringButton : ''}`}
                onClick={interactive ? () => onControl?.('download', 'notice') : undefined}
              >
                Download PDF
              </button>
              <button
                type="button"
                data-target="organization"
                data-inert={!interactive || undefined}
                tabIndex={interactive ? undefined : -1}
                className={`${styles.articleSecondaryBtn} ${isHighlighted(highlights, 'organization') ? styles.ringButton : ''}`}
                onClick={interactive ? () => onControl?.('organization', 'open') : undefined}
              >
                Access through your organization
              </button>
            </div>

            {downloadState === 'notice' && (
              <div className={styles.inPageNotice} role="status">
                Downloads are off in this viewer.
              </div>
            )}

            {orgState === 'open' && (
              <div className={styles.orgPanel}>
                <p className={styles.orgTitle}>Find your organization</p>
                <div className={styles.orgList}>
                  {page.organizations.map(org => (
                    <button
                      key={org}
                      type="button"
                      className={styles.orgOption}
                      onClick={interactive ? () => onControl?.('organization', org) : undefined}
                      tabIndex={interactive ? undefined : -1}
                    >
                      {org}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {orgState && orgState !== 'open' && (
              <div className={styles.inPageNotice} role="status">
                <strong>{orgState}.</strong> This viewer doesn’t connect to a real sign-in, so the page stops here.
              </div>
            )}

            <div className={styles.articleTabs} role="tablist" aria-label="Article sections">
              {(['Abstract', 'References'] as const).map(tab => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  data-inert={!interactive || undefined}
                  tabIndex={interactive ? undefined : -1}
                  className={styles.articleTab}
                  onClick={interactive ? () => onControl?.('tab', tab) : undefined}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'Abstract' ? (
              <div>
                <p className={styles.publisherText}>{page.abstract}</p>
                <figure className={styles.figure}>
                  <div className={styles.chartLegend}>
                    <span className={styles.legendDammed}>Dammed</span>
                    <span className={styles.legendUndammed}>Undammed</span>
                  </div>
                  <div className={styles.chartBox} aria-hidden="true">
                    <img className={styles.chartUndammed} src={chartUndammed} alt="" />
                    <img className={styles.chartDammed} src={chartDammed} alt="" />
                    <img className={styles.chartAxis} src={chartAxis} alt="" />
                  </div>
                  <div className={styles.chartMonths} aria-hidden="true">
                    <span>Apr</span>
                    <span>May</span>
                    <span>Jun</span>
                    <span>Jul</span>
                    <span>Aug</span>
                    <span>Sep</span>
                    <span>Oct</span>
                  </div>
                  <figcaption className={styles.figcaption}>{page.caption}</figcaption>
                </figure>
              </div>
            ) : (
              <ol className={styles.referencesList}>
                {page.references.map(ref => (
                  <li key={ref}>{ref}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )
    }
  }
}

export function RecordedPage({
  frame,
  live,
  highlights,
  cursor,
  controls,
  onControl,
  enlarged
}: PageViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null)
  const lastPageKeyRef = useRef<string | null>(null)

  const pageKey = frame.kind === 'page' ? `${frame.page.kind}:${frame.page.address}` : `result:${frame.result.request}`
  const regionLabel = frame.kind === 'page' ? frame.page.title : 'Recorded result'

  const updateCursor = useCallback((shouldScroll: boolean) => {
    const scroller = scrollerRef.current
    const canvas = canvasRef.current
    if (!scroller || !canvas || !cursor || frame.kind !== 'page') {
      setCursorPos(null)
      return
    }
    const targetEl = canvas.querySelector<HTMLElement>(`[data-target="${escapeAttr(cursor)}"]`)
    if (!targetEl) {
      setCursorPos(null)
      return
    }
    const canvasRect = canvas.getBoundingClientRect()
    const targetRect = targetEl.getBoundingClientRect()

    // Anchor the pointer near the target's center-right (or lower-center for wide blocks).
    const x = Math.round(targetRect.left - canvasRect.left + Math.min(targetRect.width * 0.65, targetRect.width - 14))
    const y = Math.round(targetRect.top - canvasRect.top + Math.min(targetRect.height * 0.55, targetRect.height - 6))
    setCursorPos({ x, y })

    if (shouldScroll) {
      const scrollerRect = scroller.getBoundingClientRect()
      const top = targetRect.top - scrollerRect.top + scroller.scrollTop
      const bottom = top + targetRect.height
      const pad = 24
      if (top < scroller.scrollTop + pad) {
        scroller.scrollTop = Math.max(0, top - pad)
      } else if (bottom > scroller.scrollTop + scroller.clientHeight - pad) {
        scroller.scrollTop = Math.max(0, bottom - scroller.clientHeight + pad)
      }
    }
  }, [cursor, frame.kind])

  // Reset scroll to top when switching to a different page, then scroll only this container to cursor.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller && lastPageKeyRef.current !== pageKey) {
      lastPageKeyRef.current = pageKey
      scroller.scrollTop = 0
    }
    updateCursor(true)
  }, [pageKey, cursor, enlarged, updateCursor])

  // Keep cursor anchored if viewport/container resizes without scrolling unexpectedly.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !cursor || frame.kind !== 'page' || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => updateCursor(false))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [cursor, frame.kind, updateCursor])

  return (
    <div
      ref={scrollerRef}
      className={styles.scroller}
      data-enlarged={enlarged ? 'true' : undefined}
      role="region"
      aria-label={regionLabel}
      tabIndex={0}
    >
      <div ref={canvasRef} className={styles.canvas}>
        {frame.kind === 'result' ? (
          live ? (
            <div className={styles.liveResult}>
              <div className={styles.liveResultResponse}>{frame.result.response}</div>
              <div className={styles.liveResultMessage}>{frame.result.message}</div>
            </div>
          ) : (
            <div className={styles.recordedResult}>
              <div className={styles.resultFailedLabel}>Failed</div>
              <h1 className={styles.resultHeading}>The PDF request was refused</h1>
              <div className={styles.resultBox}>
                <div>{frame.result.response}</div>
                <div className={styles.resultMessage}>{frame.result.message}</div>
              </div>
              <p className={styles.resultNote}>No page was captured after this request.</p>
            </div>
          )
        ) : (
          renderSnapshot(frame.page, { highlights, controls, onControl, live })
        )}

        {cursorPos && frame.kind === 'page' && (
          <img
            src={agentCursor}
            alt=""
            aria-hidden="true"
            className={styles.cursor}
            style={{ transform: `translate(${cursorPos.x}px, ${cursorPos.y}px)` }}
          />
        )}
      </div>
    </div>
  )
}
