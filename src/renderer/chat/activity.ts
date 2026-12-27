import type { Job, RecordedResult } from '../../shared/run'
import type { Detail } from '../foundation/controls'
import type { LiveStep, Turn } from './turn'

export interface ActivityRow {
  /** The first step's id. A job that came back later would be a new row. */
  readonly key: number
  readonly label: string
  readonly active: boolean
  readonly failed: boolean
  readonly detail: string | null
  readonly panel: readonly Detail[]
}

type Group = { job: Job; steps: LiveStep[] }

function groupSteps(steps: readonly LiveStep[]) {
  const groups: Group[] = []
  let previous: string | null = null
  for (const step of steps) {
    if (step.job && step.job.id === previous) groups.at(-1)!.steps.push(step)
    else if (step.job) groups.push({ job: step.job, steps: [step] })
    previous = step.job?.id ?? null
  }
  return groups
}

function findResult(steps: readonly LiveStep[]): RecordedResult | null {
  for (const { actions } of steps) {
    for (const { frame } of actions) if (frame.kind === 'result') return frame.result
  }
  return null
}

function panelRows({ job, steps }: Group, result: RecordedResult | null): Detail[] {
  if (result) return [
    { label: 'Request', value: result.request },
    { label: 'Response', value: result.response },
    { label: 'Message', value: '“' + result.message + '”' }
  ]
  if (job.total !== undefined) return steps.flatMap(({ title, record }) => record
    ? [{ label: record.after?.kind === 'paper' ? record.after.author : title, value: record.outcome }]
    : [])
  const step = steps.at(-1)
  const frame = step?.actions.at(-1)?.frame
  return [
    ...frame?.kind === 'page' ? [{ label: 'Page', value: frame.page.address }] : [],
    ...step?.record ? [{ label: 'Result', value: step.record.outcome }] : []
  ]
}

export function activityRows({ steps, phase }: Pick<Turn, 'steps' | 'phase'>): ActivityRow[] {
  const latest = steps.at(-1)
  return groupSteps(steps).map(group => {
    const { job, steps } = group
    const current = latest !== undefined && steps.includes(latest)
    const active = current && phase === 'running'
    const stopped = current && phase === 'stopped'
    const settled = !active && !stopped
    const result = findResult(steps)

    // The start event already carries the detail. Nothing marks a job that is about
    // to fail except that its settled label is the step's own title, not the past
    // tense. Its detail would give the refusal away. A stopped job never reached its own.
    const early = !result && (stopped || (active && steps.some(step => step.title === job.settled)))

    let detail: string | null = job.detail
    if (job.total !== undefined && !settled) {
      detail = steps.filter(step => step.record).length + ' of ' + job.total + ' saved'
    } else if (early) detail = null

    return {
      key: steps[0]!.id, active, failed: result !== null, detail,
      label: settled || result ? job.settled : job.active,
      panel: panelRows(group, result)
    }
  })
}
