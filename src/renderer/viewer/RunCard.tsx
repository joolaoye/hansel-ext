import { type KeyboardEvent, useCallback, useEffect, useId, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { RunCardProps } from '../contracts'
import { DetailPanel, IconButton, TextButton, type Detail } from '../foundation/controls'
import { counts, type ActionFrame, type Evidence, type RunRecord, type StepRecord } from '../../shared/run'
import { replayFrame } from '../../shared/replay'
import type { Tab } from '../../shared/study'
import arrowLeft from '../foundation/assets/arrow-left.svg'
import chevronDown from '../foundation/assets/chevron-down.svg'
import chevronLeft from '../foundation/assets/chevron-left.svg'
import chevronRight from '../foundation/assets/chevron-right.svg'
import expandIcon from '../foundation/assets/expand.svg'
import pauseIcon from '../foundation/assets/pause.svg'
import playIcon from '../foundation/assets/play.svg'
import styles from './RunCard.module.css'

function withPeriod(text: string): string {
  return text.endsWith('.') ? text : text + '.'
}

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

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )
  ).filter(el => el.offsetParent !== null || el.getClientRects().length > 0)
}

function buildDetailRows(step: StepRecord): Detail[] {
  if (step.kind === 'failed') {
    return [
      { label: 'Request', value: step.result.request },
      { label: 'Response', value: step.result.response, failed: true },
      { label: 'Message', value: step.result.message },
      { label: 'Page after', value: 'Not captured' }
    ]
  }
  if (step.kind === 'end') {
    return [{ label: 'Result', value: withPeriod(step.outcome) }]
  }
  return [
    { label: 'Page', value: step.after.address },
    { label: 'Result', value: withPeriod(step.outcome) }
  ]
}

export function RunCard({ run, tabs, state, dispatch, PageView }: RunCardProps) {
  const idPrefix = useId()
  const cardRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const backButtonRef = useRef<HTMLButtonElement>(null)
  const enlargeButtonRef = useRef<HTMLButtonElement>(null)
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({})
  const rowRefs = useRef<Map<number, HTMLButtonElement>>(new Map())

  const lastFollowedRef = useRef(state.followed)
  const prevExpandedRef = useRef<ReadonlySet<number>>(state.expandedSteps)
  const pendingFocusStepRef = useRef<number | null>(null)
  const lastFocusedAllStepsRef = useRef<number | null>(null)
  const wasEnlargedRef = useRef(state.enlarged)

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

  const activeStep: StepRecord | null = useMemo(() => {
    if (state.tab === 'Evidence') return stepsById.get(state.evidenceStepId) ?? null
    if (state.tab === 'Failed Attempts') return state.failedStepId === null ? null : stepsById.get(state.failedStepId) ?? null
    return null
  }, [state.tab, state.evidenceStepId, state.failedStepId, stepsById])

  const activeEvidence = state.tab === 'Evidence' && activeStep ? evidenceByStep.get(activeStep.id) ?? null : null

  const activeFrame: ActionFrame | null = useMemo(() => {
    if (!activeStep) return null
    if (state.replay.phase === 'initial') {
      if (activeStep.kind === 'captured') {
        return { kind: 'page', page: activeStep.after, target: '' }
      }
      if (activeStep.kind === 'failed') {
        return { kind: 'result', result: activeStep.result }
      }
      return null
    }
    if (state.replay.index >= 0 && state.replay.index < activeStep.actions.length) {
      return replayFrame(activeStep, state.replay.index)
    }
    return null
  }, [activeStep, state.replay])

  const isExploring = state.exploration !== null
  const showHighlights =
    state.tab === 'Evidence' &&
    !isExploring &&
    (state.replay.phase === 'initial' || state.replay.phase === 'finished')
  const highlights = showHighlights ? activeEvidence?.targets : undefined
  const cursor =
    !isExploring && state.replay.phase !== 'initial' && activeFrame?.kind === 'page'
      ? activeFrame.target
      : null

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

  // React to followed links (citations, View in All Steps, View in Evidence, View the page before it).
  useEffect(() => {
    if (!state.open || state.followed === lastFollowedRef.current) {
      prevExpandedRef.current = state.expandedSteps
      return
    }
    lastFollowedRef.current = state.followed

    cardRef.current?.scrollIntoView({ block: 'nearest' })

    if (state.tab === 'All Steps') {
      let targetStepId = pendingFocusStepRef.current
      pendingFocusStepRef.current = null

      if (targetStepId === null) {
        for (const id of state.expandedSteps) {
          if (!prevExpandedRef.current.has(id)) {
            targetStepId = id
          }
        }
      }
      if (targetStepId === null && lastFocusedAllStepsRef.current !== null && state.expandedSteps.has(lastFocusedAllStepsRef.current)) {
        targetStepId = lastFocusedAllStepsRef.current
      }
      if (targetStepId === null) {
        const failedExpanded = failedSteps.find(step => state.expandedSteps.has(step.id))
        targetStepId = failedExpanded?.id ?? Array.from(state.expandedSteps).at(-1) ?? null
      }

      if (targetStepId !== null) {
        lastFocusedAllStepsRef.current = targetStepId
        const rowBtn = rowRefs.current.get(targetStepId)
        rowBtn?.focus()
      }
    }

    prevExpandedRef.current = state.expandedSteps
  }, [state.open, state.followed, state.tab, state.expandedSteps, failedSteps])

  // Focus management for the enlarged page dialog.
  useEffect(() => {
    if (state.open && state.enlarged) {
      backButtonRef.current?.focus()
    } else if (wasEnlargedRef.current && !state.enlarged) {
      enlargeButtonRef.current?.focus()
    }
    wasEnlargedRef.current = state.open && state.enlarged
  }, [state.open, state.enlarged])

  // Escape closes enlarged view, Tab stays inside it.
  useEffect(() => {
    if (!state.open || !state.enlarged) return
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        dispatch({ type: 'shrink' })
        return
      }
      if (event.key === 'Tab' && overlayRef.current) {
        const focusables = getFocusable(overlayRef.current)
        if (focusables.length === 0) return
        const first = focusables[0]!
        const last = focusables[focusables.length - 1]!
        const active = document.activeElement
        if (event.shiftKey) {
          if (active === first || !overlayRef.current.contains(active)) {
            event.preventDefault()
            last.focus()
          }
        } else if (active === last || !overlayRef.current.contains(active)) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [state.open, state.enlarged, dispatch])

  const handleControl = useCallback(
    (control: string, value: string) => dispatch({ type: 'explore', control, value }),
    [dispatch]
  )

  const handleFollow = useCallback(
    (tab: 'Evidence' | 'All Steps', stepId: number) => {
      if (tab === 'All Steps') pendingFocusStepRef.current = stepId
      dispatch({ type: 'follow', tab, stepId })
    },
    [dispatch]
  )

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

  if (!state.open) return null

  const renderViewer = (isEnlarged: boolean) => {
    if (!activeStep || !activeFrame) return null

    const badgeText = isExploring
      ? 'Your exploration'
      : activeFrame.kind === 'result'
        ? 'Recorded result'
        : 'Agent’s view'
    const address = activeFrame.kind === 'page' ? activeFrame.page.address : activeFrame.result.request
    const actions = activeStep.actions
    const phase = state.replay.phase
    const replayLabel =
      phase === 'playing' ? 'Pause' : phase === 'paused' ? 'Resume' : 'Replay actions'
    const replayIcon = phase === 'playing' ? pauseIcon : playIcon
    const statusText =
      phase === 'initial'
        ? `${actions.length} ${actions.length === 1 ? 'action' : 'actions'} recorded`
        : actions[state.replay.index]?.label ?? ''

    return (
      <div
        className={styles.viewer}
        data-exploring={isExploring ? 'true' : undefined}
        data-enlarged={isEnlarged ? 'true' : undefined}
      >
        <div className={styles.viewerHeader}>
          <div className={styles.viewerMeta}>
            <span
              className={styles.viewerBadge}
              data-exploring={isExploring ? 'true' : undefined}
              role="status"
            >
              {badgeText}
            </span>
            <span className={styles.viewerAddress} title={address}>{address}</span>
          </div>
          <div className={styles.viewerHeaderActions}>
            {isExploring && (
              <TextButton onClick={() => dispatch({ type: 'reset' })}>
                Reset to agent’s view
              </TextButton>
            )}
            {!isEnlarged && (
              <IconButton
                ref={enlargeButtonRef}
                label="Enlarge page"
                icon={expandIcon}
                size={36}
                onClick={() => dispatch({ type: 'enlarge' })}
              />
            )}
          </div>
        </div>

        <div className={styles.viewerViewport}>
          <PageView
            frame={activeFrame}
            highlights={highlights}
            cursor={cursor}
            controls={state.exploration}
            onControl={handleControl}
            enlarged={isEnlarged}
          />
        </div>

        <div className={styles.viewerFooter}>
          {isExploring ? (
            <div className={styles.viewerNote}>
              You changed this page. The recorded run is unchanged.
            </div>
          ) : actions.length === 0 ? (
            <div className={styles.viewerNote}>
              No actions were captured for this attempt.
            </div>
          ) : (
            <div className={styles.replayBar}>
              <button
                type="button"
                className={styles.replayButton}
                onClick={() => dispatch({ type: phase === 'playing' ? 'pause' : 'play' })}
              >
                <img src={replayIcon} alt="" />
                <span>{replayLabel}</span>
              </button>
              <div className={styles.replayNav}>
                <IconButton
                  label="Previous action"
                  icon={chevronLeft}
                  size={32}
                  onClick={() => dispatch({ type: 'previous' })}
                />
                <IconButton
                  label="Next action"
                  icon={chevronRight}
                  size={32}
                  onClick={() => dispatch({ type: 'next' })}
                />
              </div>
              <div className={styles.ticks} aria-hidden="true">
                {actions.map((action, index) => {
                  const played =
                    phase === 'initial' || phase === 'finished' || index <= state.replay.index
                  return (
                    <span
                      key={`${activeStep.id}-${index}-${action.label}`}
                      className={styles.tick}
                      data-played={played ? 'true' : undefined}
                    />
                  )
                })}
              </div>
              <span className={styles.replayStatus} role="status">{statusText}</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  const activeTabId = `${idPrefix}-tab-${state.tab.replaceAll(' ', '-')}`
  const panelId = `${idPrefix}-panel`

  return (
    <>
      <div ref={cardRef} className={styles.card}>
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
            <div className={styles.split}>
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
                {renderViewer(false)}
              </div>
            </div>
          )}

          {state.tab === 'Failed Attempts' && (
            <div className={styles.split}>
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
                {renderViewer(false)}
              </div>
            </div>
          )}

          {state.tab === 'All Steps' && (
            <div className={styles.allStepsList}>
              {run.steps.map(step => {
                const isExpanded = state.expandedSteps.has(step.id)
                const detailId = `${idPrefix}-detail-${step.id}`
                const prevCaptured = step.kind === 'failed' ? previousCapturedStepId(run, step.id) : null
                const isEvidenceStep = step.kind === 'captured' && evidenceByStep.has(step.id)

                return (
                  <div key={step.id} className={styles.allStepsItem}>
                    <button
                      ref={el => {
                        if (el) rowRefs.current.set(step.id, el)
                        else rowRefs.current.delete(step.id)
                      }}
                      type="button"
                      className={styles.allStepsRow}
                      aria-expanded={isExpanded}
                      aria-controls={detailId}
                      onClick={() => dispatch({ type: 'toggle-row', stepId: step.id })}
                    >
                      <span className={styles.allStepsNum}>{step.id}</span>
                      <span className={styles.allStepsCols}>
                        <span className={styles.allStepsTitle}>{step.title}</span>
                        <span className={styles.allStepsOutcome}>
                          {step.kind === 'failed' && <strong className={styles.allStepsFailed}>Failed</strong>}
                          {step.outcome}
                        </span>
                      </span>
                      <img
                        src={isExpanded ? chevronDown : chevronRight}
                        alt=""
                        className={styles.allStepsChevron}
                      />
                    </button>

                    {isExpanded && (
                      <div id={detailId} className={styles.allStepsDetail}>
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
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {state.enlarged && activeStep && activeFrame && createPortal(
        <div
          ref={overlayRef}
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label={activeStep.title}
        >
          <div className={styles.overlayTop}>
            <button
              ref={backButtonRef}
              type="button"
              className={styles.backButton}
              onClick={() => dispatch({ type: 'shrink' })}
            >
              <img src={arrowLeft} alt="" />
              <span>Back to step {activeStep.id}</span>
            </button>
            <div className={styles.overlayTitle}>{activeStep.title}</div>
          </div>
          {renderViewer(true)}
        </div>,
        document.body
      )}
    </>
  )
}
