const mac = navigator.platform.startsWith('Mac')

/** The key as shown beside an action. */
export const shortcutLabel = (key: string) => (mac ? '⌘' : 'Ctrl ') + key

export function isShortcut(event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>, key: string) {
  const modifier = mac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey
  return modifier && !event.altKey && !event.shiftKey && event.key.toLowerCase() === key.toLowerCase()
}
