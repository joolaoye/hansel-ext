import { Check, Copy, Reply } from 'lucide-react'
import { useEffect, useState } from 'react'
import { IconButton } from '../foundation/controls'
import { Icon } from '../foundation/Icon'
import styles from './Turn.module.css'
import { timing } from './timing'
import { Tooltip } from './Tooltip'

export function ResponseActions({ text, onReply }: { text: string; onReply: (text: string) => void }) {
  // A new object each time, so copying again restarts the two seconds.
  const [result, setResult] = useState<{ readonly copied: boolean } | null>(null)
  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), timing.copiedReset)
    return () => clearTimeout(timer)
  }, [result])
  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setResult({ copied: true })
    } catch {
      setResult({ copied: false })
    }
  }
  const message = result && (result.copied ? 'Copied' : 'Couldn’t copy')
  return (
    <div className={styles.actions}>
      <Tooltip label={message ?? 'Copy'} side="below" pinned={result !== null}>
        <IconButton label="Copy" icon={<Icon icon={result?.copied ? Check : Copy} />} onClick={onCopy} />
      </Tooltip>
      <Tooltip label="Reply" side="below">
        <IconButton label="Reply" icon={<Icon icon={Reply} />} onClick={() => onReply(text)} />
      </Tooltip>
      <span role="status" className={styles.announced}>{message}</span>
    </div>
  )
}
