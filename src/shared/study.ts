export type Condition = 'reproduction' | 'extension'
export type Tab = 'Evidence' | 'Failed Attempts' | 'All Steps'

export function parseCondition(value: string | undefined): Condition {
  if (value === undefined) return 'reproduction'
  if (value === 'reproduction' || value === 'extension') return value
  throw new Error('HANSEL_CONDITION must be reproduction or extension')
}

// This is the only place the experimental condition affects the interface.
export function tabsFor(condition: Condition): readonly Tab[] {
  return condition === 'extension'
    ? ['Evidence', 'Failed Attempts', 'All Steps']
    : ['Evidence', 'All Steps']
}
