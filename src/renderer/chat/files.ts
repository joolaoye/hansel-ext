/** What is kept of a chosen file. Its contents are never read. */
export interface Attachment {
  readonly name: string
  readonly size: number
}

/** Lowercase, or empty for a name without one. */
export function extension(name: string) {
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
}

/** In decimal units, like Finder. */
export function fileSize(bytes: number) {
  if (bytes < 1000) return bytes + (bytes === 1 ? ' byte' : ' bytes')
  const kilobytes = Math.round(bytes / 1000)
  if (kilobytes < 1000) return kilobytes + ' KB'
  const megabytes = bytes / 1e6
  return megabytes < 999.95 ? megabytes.toFixed(1) + ' MB' : (bytes / 1e9).toFixed(1) + ' GB'
}

export function describeFile({ name, size }: Attachment) {
  const type = extension(name).toUpperCase()
  return (type && type.length <= 5 ? type + ' · ' : '') + fileSize(size)
}
