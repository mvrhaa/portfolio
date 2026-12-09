import type { ReactNode } from 'react'
import { Button, ExternalButton } from '@/ui/Button'
import { Divider } from '@/ui/Divider'
import { Keycap } from '@/ui/Keycap'
import { Tag } from '@/ui/Tag'
import { WindowChrome } from '@/ui/WindowChrome'
import styles from './UiPlayground.module.css'

const colors = [
  '--bg',
  '--surface',
  '--fg',
  '--dim',
  '--decor',
  '--accent',
  '--on-accent',
]

const textSizes = [
  '--text-xs',
  '--text-sm',
  '--text-base',
  '--text-md',
  '--text-lg',
  '--text-xl',
]

const spaces = [
  '--space-1',
  '--space-2',
  '--space-3',
  '--space-4',
  '--space-5',
  '--space-6',
  '--space-7',
]

type SectionProps = {
  title: string
  children: ReactNode
}

function Section({ title, children }: SectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.label}>{title}</h2>
      {children}
    </section>
  )
}

export function UiPlayground() {
  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>/dev/ui</h1>

      <Section title="colors">
        <div className={styles.row}>
          {colors.map((name) => (
            <figure key={name} className={styles.swatch}>
              <div
                className={styles.chip}
                style={{ background: `var(${name})` }}
              />
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="type scale">
        {textSizes.map((name) => (
          <p key={name} style={{ fontSize: `var(${name})` }}>
            {name} name.surname
          </p>
        ))}
      </Section>

      <Section title="fonts">
        <p>--font-mono: JetBrains Mono 0123 AaBb</p>
        <p className={styles.ascii}>--font-ascii: DejaVu Mono ░▒▓█ ┌─┐ └─┘</p>
      </Section>

      <Section title="spacing">
        {spaces.map((name) => (
          <div key={name} className={styles.spaceRow}>
            <span className={styles.spaceName}>{name}</span>
            <span
              className={styles.spaceBar}
              style={{ width: `var(${name})` }}
            />
          </div>
        ))}
      </Section>

      <Section title="keycap">
        <p className={styles.row}>
          <span>
            <Keycap>ESC</Keycap> <span className={styles.dim}>skip intro</span>
          </span>
          <span>
            <Keycap>L</Keycap> <span className={styles.dim}>plain list</span>
          </span>
        </p>
      </Section>

      <Section title="tag">
        <p className={styles.row}>
          <Tag tone="accent">Role type · from 20XX</Tag>
          <Tag>tag</Tag>
        </p>
      </Section>

      <Section title="divider">
        <Divider />
      </Section>

      <Section title="button">
        <p className={styles.row}>
          <Button variant="primary">open full case</Button>
          <ExternalButton href="https://example.com/">live</ExternalButton>
          <ExternalButton href="https://example.com/">repo</ExternalButton>
        </p>
      </Section>

      <Section title="window">
        <div className={styles.windows}>
          <WindowChrome title="ABOUT.TXT" controls={['close']}>
            <div className={styles.stack}>
              <p className={styles.name}>Name Surname</p>
              <p>Role / Title — City, Country</p>
              <p className={styles.dim}>
                Bio placeholder: two or three lines about who you are.
              </p>
            </div>
          </WindowChrome>
          <WindowChrome title="PROJECT-2 — CASE">
            <div className={styles.stack}>
              <p className={styles.name}>Project 2</p>
              <p>
                Description project 2 — what it is, your role and the result.
              </p>
              <Divider />
              <p className={styles.row}>
                <Button variant="primary">open full case</Button>
                <ExternalButton href="https://example.com/">
                  live
                </ExternalButton>
              </p>
            </div>
          </WindowChrome>
        </div>
      </Section>
    </main>
  )
}
