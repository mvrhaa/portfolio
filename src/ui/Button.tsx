import type { ComponentProps, ReactNode } from 'react'
import styles from './Button.module.css'

type Variant = 'primary' | 'secondary'

type ButtonProps = ComponentProps<'button'> & {
  variant?: Variant
}

function classesOf(variant: Variant, className?: string) {
  return [styles.button, styles[variant], className].filter(Boolean).join(' ')
}

function Bracketed({ children }: { children: ReactNode }) {
  return (
    <>
      <span aria-hidden="true">[</span>
      {children}
      <span aria-hidden="true">]</span>
    </>
  )
}

export function Button({
  variant = 'secondary',
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={classesOf(variant, className)} {...props}>
      <Bracketed>{children}</Bracketed>
    </button>
  )
}

type ExternalButtonProps = Omit<ComponentProps<'a'>, 'target' | 'rel'> & {
  href: string
  variant?: Variant
}

/**
 * A link to another site that looks like a button. It always opens in a
 * new tab, and the other site gets neither this page's window nor its
 * address.
 */
export function ExternalButton({
  variant = 'secondary',
  className,
  children,
  ...props
}: ExternalButtonProps) {
  return (
    <a
      {...props}
      className={classesOf(variant, className)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Bracketed>
        {children}
        <span aria-hidden="true">↗</span>
      </Bracketed>
    </a>
  )
}
