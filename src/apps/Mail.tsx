import { strings } from '@/strings'
import styles from './Mail.module.css'

/** The little gmail window: just the address, to select and copy. */
export function Mail() {
  return <p className={styles.address}>{strings.contact.email}</p>
}
