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
  /** a back button before the title, as on a phone */
  onBack?: () => void
  children: ReactNode
}

export function WindowChrome({
  title,
  controls = ['minimize', 'maximize', 'close'],
  className,
  bodyClassName,
  onControl,
  dragHandlers,
  onBack,
  children,
}: WindowChromeProps) {
  const titleId = useId()
  const classes = [styles.window, className].filter(Boolean).join(' ')

  return (
    <section
      className={classes}
      // a window on the desktop: not modal, the others stay usable
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
    >
      <header
        className={styles.titlebar}
        data-draggable={dragHandlers ? 'true' : undefined}
        {...dragHandlers}
      >
        {onBack && (
          <button type="button" className={styles.back} onClick={onBack}>
            <span aria-hidden="true">←</span> back
          </button>
        )}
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
