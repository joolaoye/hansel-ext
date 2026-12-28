import type { ComponentType, Dispatch, ReactNode, Ref } from 'react'
import type { ChatAction, ChatState } from './chat/state'
import type { ActionFrame, Citation, Controls, RunRecord, RunSource } from '../shared/run'
import type { ViewerAction, ViewerState } from '../shared/replay'
import type { Tab } from '../shared/study'

/**
 * One recorded page or response. The live browser and the viewer both use it.
 * It fills its parent and is its own scroll container. It scrolls itself to an
 * off-screen cursor target without moving any ancestor.
 */
export interface PageViewProps {
  readonly frame: ActionFrame
  /** Live pages can be watched but not used. A refused request shows only its raw response. */
  readonly live?: boolean
  /** Targets to ring. */
  readonly highlights?: readonly string[]
  /** The target under the agent cursor. The frame says what the agent does to it. */
  readonly cursor?: string | null
  /** Exploration values, laid over the snapshot's own controls. */
  readonly controls?: Controls | null
  /** Called when a person uses a control. Without it, controls do nothing. */
  readonly onControl?: (control: string, value: string) => void
}
export type PageView = ComponentType<PageViewProps>

/**
 * One chat. All of them stay mounted, so a hidden one keeps its scroll position
 * and its run goes on.
 * The conversation never receives the condition or its tabs. It places the
 * card between the run summary and the response, and reports what was selected.
 */
export interface ConversationProps {
  readonly chat: ChatState
  readonly dispatch: Dispatch<ChatAction>
  readonly title: string
  readonly hidden: boolean
  /** Moves the focus to the composer each time it changes to a new object. */
  readonly focus: object | null
  readonly sidebarOpen: boolean
  readonly onToggleSidebar: () => void
  readonly source: RunSource
  readonly PageView: PageView
  readonly viewerOpen: boolean
  readonly onToggleViewer: () => void
  readonly onCitation: (citation: Citation) => void
  /** Called once the finished run has folded away. */
  readonly onRun: (run: RunRecord) => void
  readonly renderRunCard: () => ReactNode
  /** Joins the layout beside the chat. */
  readonly runPanel: ReactNode
}

export interface RunCardProps {
  readonly run: RunRecord
  readonly tabs: readonly Tab[]
  readonly state: ViewerState
  readonly dispatch: Dispatch<ViewerAction>
  readonly PageView: PageView
  /** Takes the focus when the side panel closes itself. */
  readonly panelToggle?: Ref<HTMLButtonElement>
}
