import { ChevronDown, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Icon } from '../foundation/Icon'
import spinner from '../foundation/assets/spinner.svg'
import styles from './Disclosure.module.css'

/** The arrow turns at once. It never animates. */
export function Arrow({ open }: { open: boolean }) {
  return <Icon icon={open ? ChevronDown : ChevronRight} size={12} />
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
