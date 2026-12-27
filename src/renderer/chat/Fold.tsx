import { useEffect, useState, type ReactNode } from 'react'
import styles from './Fold.module.css'
import { timing } from './timing'

/**
 * Unfolds content below a disclosure. It clips only while moving, so focus
 * outlines inside stay whole. `instant` skips the movement, for a link that
 * scrolls to something inside.
 */
export function Fold({ open, instant, children }: { open: boolean; instant?: boolean; children: ReactNode }) {
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)
  useEffect(() => {
    if (open || !mounted) return
    const timer = setTimeout(() => setMounted(false), timing.fold)
    return () => clearTimeout(timer)
  }, [open, mounted])
  if (!open && !mounted) return null
  return (
    <div className={styles.fold} data-closing={!open || undefined} data-instant={instant || undefined} inert={!open}>
      <div>{children}</div>
    </div>
  )
}
