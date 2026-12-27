/**
 * A capture is local data. Its display address must never be loaded.
 * It holds everything the page shows, so a page component invents no content.
 */
export type PageSnapshot = {
  readonly title: string
  readonly address: string
  readonly controls?: Controls
} & PageContent

/** Values of the page's own controls, such as the open tab. */
export type Controls = Readonly<Record<string, string>>

export type PageContent =
  | { readonly kind: 'list'; readonly rows: readonly { readonly title: string; readonly author: string }[] }
  | { readonly kind: 'paper'; readonly journal: string; readonly author: string; readonly heading: string; readonly body: string }
  | { readonly kind: 'drive'; readonly count: string; readonly files: readonly { readonly name: string; readonly size: string }[] }
  | { readonly kind: 'search'; readonly query: string; readonly results: readonly { readonly site: string; readonly title: string }[] }
  | { readonly kind: 'issue'; readonly volume: string; readonly heading: string; readonly contents: readonly string[]; readonly linked: string }
  | {
      readonly kind: 'article'; readonly volume: string; readonly type: string
      readonly heading: string; readonly authors: string; readonly abstract: string
      readonly caption: string; readonly references: readonly string[]
      readonly organizations: readonly string[]
    }

export interface RecordedResult {
  readonly request: string
  readonly response: string
  readonly message: string
}

/** What the agent does to an action's target. */
export type Gesture = 'read' | 'click' | 'search'

export type ActionFrame =
  | { readonly kind: 'page'; readonly page: PageSnapshot; readonly target: string; readonly gesture?: Gesture }
  | { readonly kind: 'result'; readonly result: RecordedResult }

export interface RecordedAction {
  readonly label: string
  readonly liveMs: number
  readonly frame: ActionFrame
  /** Shown under the live page during this action. */
  readonly note?: string
}

/**
 * One activity row. Consecutive steps with the same job id share a row.
 * `active` is the present tense, kept if the run stops partway through.
 * A job that `fails` shows no detail until its result frame arrives. Then it reads
 * `settled`, "Failed" and the detail.
 */
export interface Job {
  readonly id: string
  readonly active: string
  readonly settled: string
  readonly detail: string
  /** Until the job settles, the detail reads "4 of 8 saved", counting completed steps. */
  readonly total?: number
  readonly fails?: true
}

interface Step {
  readonly id: number
  readonly title: string
  readonly outcome: string
  readonly job: Job | null
  readonly before: PageSnapshot | null
  readonly actions: readonly RecordedAction[]
}

export type StepRecord = Step & (
  | { readonly kind: 'captured'; readonly after: PageSnapshot }
  | { readonly kind: 'failed'; readonly after: null; readonly result: RecordedResult; readonly attempt: Attempt }
  | { readonly kind: 'end'; readonly after: null }
)

export interface Attempt {
  readonly tried: string
  readonly obstacle: string
}

export interface Evidence {
  readonly stepId: number
  readonly description: string
  readonly targets: readonly string[]
}

export interface Citation {
  readonly tab: 'Evidence' | 'All Steps'
  readonly stepId: number
}

export interface Claim {
  readonly text: string
  readonly citation: Citation
}

export interface RunRecord {
  readonly title: string
  readonly prompt: string
  readonly acknowledgment: string
  readonly claims: readonly Claim[]
  readonly steps: readonly StepRecord[]
  readonly evidence: readonly Evidence[]
}

export function counts(run: RunRecord) {
  return {
    pages: run.steps.filter(step => step.kind === 'captured').length,
    failures: run.steps.filter(step => step.kind === 'failed').length,
    steps: run.steps.length,
    evidence: run.evidence.length
  }
}

/**
 * A stopped turn receives only events already emitted, never the future trace.
 * Folding is absent because its length depends on the live panel, which the
 * conversation owns. It folds after `done`, then shows the response.
 */
export type RunEvent =
  | { readonly type: 'phase'; readonly phase: 'thinking' | 'opening' | 'running' }
  | { readonly type: 'acknowledging'; readonly text: string }
  | { readonly type: 'step-start'; readonly stepId: number; readonly title: string; readonly job: Job | null }
  | { readonly type: 'action'; readonly stepId: number; readonly index: number; readonly action: RecordedAction }
  | { readonly type: 'step-complete'; readonly step: StepRecord }
  | { readonly type: 'stopped' }
  | { readonly type: 'done'; readonly run: RunRecord }

/** Each event is yielded when its phase or action begins. Aborting yields `stopped`, then ends. */
export interface RunSource {
  /** Names the chat that starts with this message, before the run begins. */
  title(prompt: string): string
  start(prompt: string, signal: AbortSignal): AsyncIterable<RunEvent>
}
