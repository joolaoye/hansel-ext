import type { LucideIcon } from 'lucide-react'
import styles from './controls.module.css'

/** A decorative Lucide icon in the current text color. `stroke` is in pixels at any size. */
export function Icon({ icon: Drawing, size = 16, stroke = size < 16 ? 1.5 : 1.4 }: {
  icon: LucideIcon; size?: 12 | 14 | 15 | 16 | 18; stroke?: number
}) {
  return <Drawing className={styles.drawing} size={size} strokeWidth={stroke} absoluteStrokeWidth />
}
