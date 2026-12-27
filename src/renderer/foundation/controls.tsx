import type { ComponentProps, ReactNode } from 'react'
import styles from './controls.module.css'

type ButtonProps = Omit<ComponentProps<'button'>, 'aria-label'>

/** The label names the action, since the icon is decorative. */
export function IconButton({ label, icon, size = 32, round, className = '', ...props }: ButtonProps & {
  label: string; icon: string; size?: 32 | 36 | 38; round?: boolean
}) {
  return (
    <button type="button" {...props} aria-label={label} data-size={size} data-round={round || undefined}
      className={styles.icon + ' ' + className}>
      <img src={icon} alt="" />
    </button>
  )
}

export function TextButton({ className = '', ...props }: ComponentProps<'button'>) {
  return <button type="button" {...props} className={styles.text + ' ' + className} />
}

export interface Detail {
  readonly label: string
  readonly value: string
  readonly failed?: boolean
}

/** Opens under an activity row or an All Steps row. Only All Steps passes a link as children. */
export function DetailPanel({ rows, children }: { rows: readonly Detail[]; children?: ReactNode }) {
  return (
    <div className={styles.panel}>
      <dl>
        {rows.map(({ label, value, failed }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{failed && <strong>Failed</strong>}{value}</dd>
          </div>
        ))}
      </dl>
      {children && <div className={styles.link}>{children}</div>}
    </div>
  )
}
