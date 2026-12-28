import { Globe } from 'lucide-react'
import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react'
import type { RunCardProps } from '../contracts'
import { DetailPanel, TextButton, type Detail } from '../foundation/controls'
import { sentence } from '../foundation/text'
import { counts, type Evidence, type RunRecord, type StepRecord } from '../../shared/run'
import type { Tab } from '../../shared/study'
import { timing } from '../chat/timing'
import { TraceList, TraceRow } from '../chat/TraceRow'
import { Icon } from '../foundation/Icon'
import { ReplayBar } from './ReplayBar'
import styles from './RunCard.module.css'
import { viewedPage } from './view'
import { ResetButton, ViewerLabel } from './ViewerLabel'

function tabCount(run: RunRecord, tab: Tab): number {
  const summary = counts(run)
  if (tab === 'Evidence') return summary.evidence
  if (tab === 'Failed Attempts') return summary.failures
  return summary.steps
}

function previousCapturedStepId(run: RunRecord, beforeStepId: number): number | null {
  for (let i = run.steps.length - 1; i >= 0; i--) {
    const step = run.steps[i]
    if (step && step.id < beforeStepId && step.kind === 'captured') return step.id
  }
  return null
}

function buildDetailRows(step: StepRecord): Detail[] {
  if (step.kind === 'failed') {
    return [
      { label: 'Request', value: step.result.request },
      { label: 'Response', value: step.result.response },
      { label: 'Message', value: step.result.message },
      { label: 'Page after', value: 'Not captured' }
    ]
  }
  if (step.kind === 'end') {
    return [{ label: 'Result', value: sentence(step.outcome) }]
  }
  return [
    { label: 'Page', value: step.after.address },
    { label: 'Result', value: sentence(step.outcome) }
  ]
}

export function RunCard({ run, tabs, state, dispatch, PageView, panelToggle }: RunCardProps) {
  const idPrefix = useId()
  const cardRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({})
  const rowRefs = useRef<Map<number, HTMLButtonElement>>(new Map())

  const evidenceByStep = useMemo(() => {
    const map = new Map<number, Evidence>()
    for (const entry of run.evidence) map.set(entry.stepId, entry)
    return map
  }, [run.evidence])

  const stepsById = useMemo(() => {
    const map = new Map<number, StepRecord>()
    for (const step of run.steps) map.set(step.id, step)
    return map
  }, [run.steps])

  const evidenceSteps = useMemo(
    () => run.evidence.map(entry => ({ entry, step: stepsById.get(entry.stepId) })).filter(
      (item): item is { entry: Evidence; step: StepRecord } => Boolean(item.step)
    ),
    [run.evidence, stepsById]
  )

  const failedSteps = useMemo(
    () => run.steps.filter(step => step.kind === 'failed'),
    [run.steps]
  )

  const viewed = viewedPage(run, state)

  // Own the 1500ms replay timer (motion.timer.replay-step).
  useEffect(() => {
    if (!state.open || state.tab === 'All Steps' || state.exploration !== null || state.replay.phase !== 'playing') {
      return
    }
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--motion-timer-replay-step')
    const ms = Number.parseFloat(raw) || 1500
    const timerId = window.setInterval(() => dispatch({ type: 'tick' }), ms)
    return () => window.clearInterval(timerId)
  }, [state.open, state.tab, state.exploration, state.replay.phase, state.evidenceStepId, state.failedStepId, dispatch])

  // Bring a followed link into view. The card may mount because of the link.
  useEffect(() => {
    if (!state.followed) return
    cardRef.current?.scrollIntoView({ block: 'nearest' })
    if (state.followed.tab === 'All Steps') {
      const row = rowRefs.current.get(state.followed.stepId)
      // The parent holds the row and its open details.
      row?.parentElement?.scrollIntoView({ block: 'nearest' })
      row?.focus({ preventScroll: true })
    }
  }, [state.followed])

  // Moving the page resizes the card, so keep it in view while the chat changes width.
  const wasPanel = useRef(state.panel)
  useLayoutEffect(() => {
    if (wasPanel.current === state.panel) return
    wasPanel.current = state.panel
    const card = cardRef.current!
    const keep = () => card.scrollIntoView({ block: 'nearest' })
    keep()
    const observer = new ResizeObserver(keep)
    observer.observe(card)
    const timer = setTimeout(() => observer.disconnect(), timing.panelUnmount)
    return () => { observer.disconnect(); clearTimeout(timer) }
  }, [state.panel])

  const handleFollow = (tab: 'Evidence' | 'All Steps', stepId: number) =>
    dispatch({ type: 'follow', tab, stepId })

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabs.length - 1

    if (nextIndex === null) return
    event.preventDefault()
    const nextTab = tabs[nextIndex]
    if (!nextTab) return
    dispatch({ type: 'select-tab', tab: nextTab })
    tabRefs.current[nextTab]?.focus()
  }

  const renderViewer = () => {
    if (!viewed) return null
    const exploring = state.exploration !== null
    return (
      <div className={styles.viewer} data-exploring={exploring || undefined} data-panel={state.panel || undefined}>
        <div className={styles.viewerHeader}>
          <Icon icon={Globe} size={14} />
          <span className={styles.siteName}>{viewed.siteName}</span>
          {!state.panel && (
            <ViewerLabel exploring={exploring} recorded={viewed.frame.kind === 'result' ? 'Recorded result' : 'Agent’s view'} />
          )}
          <span className={styles.viewerActions}>
            {exploring && !state.panel && <ResetButton dispatch={dispatch} />}
            <button ref={panelToggle} type="button" className={styles.panelToggle}
              onClick={() => dispatch({ type: 'toggle-panel' })}>
              {state.panel ? 'Hide panel' : 'Show panel'}
            </button>
          </span>
        </div>
        {!state.panel && (
          <>
            <div className={styles.viewerViewport}>
              <PageView frame={viewed.frame} highlights={viewed.highlights} cursor={viewed.cursor}
                controls={state.exploration}
                onControl={(control, value) => dispatch({ type: 'explore', control, value })} />
            </div>
            <div className={styles.viewerFooter}><ReplayBar step={viewed.step} state={state} dispatch={dispatch} /></div>
          </>
        )}
      </div>
    )
  }

  const activeTabId = `${idPrefix}-tab-${state.tab.replaceAll(' ', '-')}`
  const panelId = `${idPrefix}-panel`

  return (
    <div ref={cardRef} className={styles.card} data-panel={state.panel || undefined}>
      <div className={styles.tabList} role="tablist" aria-label="Run record">
        {tabs.map((tab, index) => {
          const isSelected = state.tab === tab
          const tabId = `${idPrefix}-tab-${tab.replaceAll(' ', '-')}`
          return (
            <button
              key={tab}
              ref={el => { tabRefs.current[tab] = el }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              className={styles.tab}
              onClick={() => dispatch({ type: 'select-tab', tab })}
              onKeyDown={event => handleTabKeyDown(event, index)}
            >
              <span>{tab}</span>
              <span className={styles.tabCount}>{tabCount(run, tab)}</span>
            </button>
          )
        })}
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={activeTabId}>
        {state.tab === 'Evidence' && (
          <div className={styles.split} data-panel={state.panel || undefined}>
            <div className={styles.timeline} aria-label="Evidence steps">
              {evidenceSteps.map(({ entry, step }, index) => {
                const isSelected = state.evidenceStepId === step.id
                const next = evidenceSteps[index + 1]?.step
                const skipped = next ? next.id - step.id > 1 : false
                return (
                  <div key={step.id} className={styles.stepItem}>
                    {next && (
                      <span
                        className={skipped ? styles.connectorDashed : styles.connectorSolid}
                        aria-hidden="true"
                      />
                    )}
                    <div className={styles.stepCard} data-selected={isSelected ? 'true' : undefined}>
                      <button
                        type="button"
                        className={styles.stepButton}
                        aria-current={isSelected ? 'step' : undefined}
                        onClick={() => dispatch({ type: 'select-step', stepId: step.id })}
                      >
                        <span
                          className={styles.marker}
                          data-kind="captured"
                          data-selected={isSelected ? 'true' : undefined}
                        >
                          {step.id}
                        </span>
                        <span className={styles.stepHeadingWrap}>
                          <span className={styles.stepTitle}>{step.title}</span>
                        </span>
                      </button>
                      {isSelected && (
                        <div className={styles.stepBody}>
                          <p>{entry.description}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className={styles.viewerColumn}>
              {renderViewer()}
            </div>
          </div>
        )}

        {state.tab === 'Failed Attempts' && (
          <div className={styles.split} data-panel={state.panel || undefined}>
            <div className={styles.timeline} aria-label="Failed attempts">
              {failedSteps.map((step, index) => {
                const isSelected = state.failedStepId === step.id
                const next = failedSteps[index + 1]
                const skipped = next ? next.id - step.id > 1 : false
                return (
                  <div key={step.id} className={styles.stepItem}>
                    {next && (
                      <span
                        className={skipped ? styles.connectorDashed : styles.connectorSolid}
                        aria-hidden="true"
                      />
                    )}
                    <div className={styles.stepCard} data-selected={isSelected ? 'true' : undefined}>
                      <button
                        type="button"
                        className={styles.stepButton}
                        aria-current={isSelected ? 'step' : undefined}
                        onClick={() => dispatch({ type: 'select-step', stepId: step.id })}
                      >
                        <span
                          className={styles.marker}
                          data-kind="failed"
                          data-selected={isSelected ? 'true' : undefined}
                        >
                          {step.id}
                        </span>
                        <span className={styles.stepHeadingWrap}>
                          <span className={styles.stepTitle}>{step.title}</span>
                          <span className={styles.failedLabel}>Failed</span>
                        </span>
                      </button>
                      {isSelected && step.kind === 'failed' && (
                        <div className={styles.stepBody}>
                          <div className={styles.attemptFields}>
                            <div>
                              <span className={styles.attemptLabel}>What the agent tried</span>
                              <p>{step.attempt.tried}</p>
                            </div>
                            <div>
                              <span className={styles.attemptLabel}>What got in the way</span>
                              <p>{step.attempt.obstacle}</p>
                            </div>
                          </div>
                          <div className={styles.attemptAction}>
                            <TextButton onClick={() => handleFollow('All Steps', step.id)}>
                              View in All Steps
                            </TextButton>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className={styles.viewerColumn}>
              {renderViewer()}
            </div>
          </div>
        )}

        {state.tab === 'All Steps' && (
          <div className={styles.allSteps}>
            <TraceList>
              {run.steps.map(step => {
                const prevCaptured = step.kind === 'failed' ? previousCapturedStepId(run, step.id) : null
                const isEvidenceStep = step.kind === 'captured' && evidenceByStep.has(step.id)
                return (
                  <TraceRow
                    key={step.id}
                    label={step.title}
                    failed={step.kind === 'failed'}
                    number={step.id}
                    open={state.expandedSteps.has(step.id)}
                    instant={state.followed?.stepId === step.id}
                    buttonRef={el => {
                      if (el) rowRefs.current.set(step.id, el)
                      else rowRefs.current.delete(step.id)
                    }}
                    onToggle={() => dispatch({ type: 'toggle-row', stepId: step.id })}
                  >
                    <DetailPanel rows={buildDetailRows(step)}>
                      {step.kind === 'failed' && prevCaptured !== null && (
                        <TextButton onClick={() => handleFollow('Evidence', prevCaptured)}>
                          View the page before it, step {prevCaptured}
                        </TextButton>
                      )}
                      {isEvidenceStep && (
                        <TextButton onClick={() => handleFollow('Evidence', step.id)}>
                          View this page in Evidence
                        </TextButton>
                      )}
                    </DetailPanel>
                  </TraceRow>
                )
              })}
            </TraceList>
          </div>
        )}
      </div>
    </div>
  )
}
