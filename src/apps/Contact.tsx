import { strings } from '@/strings'
import {
  useWindowStore,
  windowLayouts,
  type WindowLayout,
} from '@/wm/windowStore'
import { mailLayout } from './mailLayout'
import styles from './Contact.module.css'

type ContactProps = {
  /** the contact window, so the gmail window opens next to it */
  frame?: WindowLayout
}

export function Contact({ frame = windowLayouts.contact }: ContactProps) {
  const contact = strings.contact
  const openWindow = useWindowStore((state) => state.openWindow)

  function openMail() {
    openWindow(
      'gmail',
      undefined,
      mailLayout(frame, globalThis.innerWidth, globalThis.innerHeight),
    )
  }

  return (
    <ul className={styles.contact} aria-label={contact.linksLabel}>
      <li>
        <button type="button" className={styles.link} onClick={openMail}>
          {contact.mailLabel}
        </button>
      </li>
      {contact.links.map((link) => (
        <li key={link.label}>
          <a
            className={styles.link}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
