import type { ComponentType, Dispatch, ReactNode } from 'react'
import type { ActionFrame, Citation, Controls, RunRecord, RunSource } from '../shared/run'
import type { ViewerAction, ViewerState } from '../shared/replay'
import type { Tab } from '../shared/study'

/**
 * One recorded page or response. The live panel and the viewer both use it.
 * It fills its parent and is its own scroll container. It scrolls itself to an
 * off-screen cursor target without moving any ancestor.
 */
export interface PageViewProps {
  readonly frame: ActionFrame
  /** Live pages can be watched but not used. A refused request shows only its raw response. */
  readonly live?: boolean
  /** Targets to ring. */
  readonly highlights?: readonly string[]
  /** The target under the agent cursor. */
  readonly cursor?: string | null
  /** Exploration values, laid over the snapshot's own controls. */
  readonly controls?: Controls | null
  /** Called when a person uses a control. Without it, controls do nothing. */
  readonly onControl?: (control: string, value: string) => void
  /** Text grows from 15px to 17px. */
  readonly enlarged?: boolean
}
export type PageView = ComponentType<PageViewProps>

/**
 * The conversation never receives the condition or its tabs. It places the
 * card between the run summary and the response, and reports what was selected.
 */
export interface ConversationProps {
  readonly source: RunSource
  readonly PageView: PageView
  readonly viewerOpen: boolean
  readonly onToggleViewer: () => void
  readonly onCitation: (citation: Citation) => void
  /** The finished run, or null when a new chat starts. */
  readonly onRun: (run: RunRecord | null) => void
  readonly renderRunCard: () => ReactNode
}

export interface RunCardProps {
  readonly run: RunRecord
  readonly tabs: readonly Tab[]
  readonly state: ViewerState
  readonly dispatch: Dispatch<ViewerAction>
  readonly PageView: PageView
}
