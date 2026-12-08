import { strings } from '@/strings'
import styles from './Contact.module.css'

export function Contact() {
  const contact = strings.contact

  return (
    <div className={styles.contact}>
      <a className={styles.link} href={`mailto:${contact.email}`}>
        {contact.email}
      </a>
      <ul className={styles.links} aria-label={contact.linksLabel}>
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
    </div>
  )
}
