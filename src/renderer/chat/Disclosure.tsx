import type { ReactNode } from 'react'
import down from '../foundation/assets/chevron-down.svg'
import right from '../foundation/assets/chevron-right.svg'
import spinner from '../foundation/assets/spinner.svg'
import styles from './Disclosure.module.css'

/** The arrow turns at once. It never animates. */
export function Arrow({ open }: { open: boolean }) {
  return <img src={open ? down : right} alt="" />
}

export function Spinner() {
  return <img className={styles.spinner} src={spinner} alt="" />
}

export function DisclosureTrigger({ open, busy, onClick, children }: {
  open: boolean; busy?: boolean; onClick: () => void; children: ReactNode
}) {
  return (
    <button type="button" className={styles.trigger} aria-expanded={open} onClick={onClick}>
      {busy && <Spinner />}
      <span>{children}</span>
      <Arrow open={open} />
    </button>
  )
}
