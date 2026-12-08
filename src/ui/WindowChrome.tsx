import { useId, type HTMLAttributes, type ReactNode } from 'react'
import styles from './WindowChrome.module.css'

type Control = 'minimize' | 'maximize' | 'close'
type ControlHandler = (control: Control) => void
type DragHandlers = Pick<
  HTMLAttributes<HTMLElement>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
>

const symbols: Record<Control, string> = {
  minimize: '_',
  maximize: '□',
  close: '×',
}

type WindowChromeProps = {
  title: string
  controls?: Control[]
  className?: string
  bodyClassName?: string
  onControl?: ControlHandler
  /** pointer handlers that let the whole title bar drag the window */
  dragHandlers?: DragHandlers
  children: ReactNode
}

export function WindowChrome({
  title,
  controls = ['minimize', 'maximize', 'close'],
  className,
  bodyClassName,
  onControl,
  dragHandlers,
  children,
}: WindowChromeProps) {
  const titleId = useId()
  const classes = [styles.window, className].filter(Boolean).join(' ')

  return (
    <section className={classes} aria-labelledby={titleId}>
      <header
        className={styles.titlebar}
        data-draggable={dragHandlers ? 'true' : undefined}
        {...dragHandlers}
      >
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <div className={styles.controls}>
          {controls.map((control) => (
            <button
              key={control}
              type="button"
              className={styles.control}
              aria-label={control}
              onClick={() => onControl?.(control)}
            >
              <span aria-hidden="true">{symbols[control]}</span>
            </button>
          ))}
        </div>
      </header>
      <div className={[styles.body, bodyClassName].filter(Boolean).join(' ')}>
        {children}
      </div>
    </section>
  )
}
