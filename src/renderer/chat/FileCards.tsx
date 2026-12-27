import { FileArchive, FileImage, FileText, X } from 'lucide-react'
import { IconButton } from '../foundation/controls'
import { Icon } from '../foundation/Icon'
import styles from './FileCards.module.css'
import { describeFile, extension, type Attachment } from './files'

const images = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'heic', 'svg', 'tiff']
const archives = ['zip', 'gz', 'tar', 'tgz', 'rar', '7z']

function iconFor(name: string) {
  const type = extension(name)
  return images.includes(type) ? FileImage : archives.includes(type) ? FileArchive : FileText
}

/** Files waiting in the composer, which can be removed, or sent with a message. */
export function FileCards({ files, label, className = '', onRemove }: {
  files: readonly Attachment[]; label: string; className?: string; onRemove?: (index: number) => void
}) {
  return (
    <ul className={styles.list + ' ' + className} aria-label={label}>
      {files.map((file, index) => {
        // The end of a long name stays, since it tells similar files apart.
        const cut = Math.max(0, file.name.length - 10)
        return (
          <li key={index} className={styles.card}>
            <span className={styles.icon}><Icon icon={iconFor(file.name)} /></span>
            <span className={styles.text}>
              <span className={styles.name} title={file.name}><span>{file.name.slice(0, cut)}</span>{file.name.slice(cut)}</span>
              <small>{describeFile(file)}</small>
            </span>
            {onRemove && <IconButton className={styles.remove} label={'Remove ' + file.name} round
              icon={<Icon icon={X} size={12} />} onClick={() => onRemove(index)} />}
          </li>
        )
      })}
    </ul>
  )
}
