import type { LucideIcon } from 'lucide-react'
import styles from './controls.module.css'

/** A decorative Lucide icon in the current text color. The stroke is in pixels at any size. */
export function Icon({ icon: Drawing, size = 16 }: {
  icon: LucideIcon; size?: 12 | 14 | 16
}) {
  return <Drawing className={styles.drawing} size={size} strokeWidth={size === 12 ? 1.5 : 1.25} absoluteStrokeWidth />
}
