import {
  useId,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import styles from './WindowChrome.module.css'

type Control = 'minimize' | 'maximize' | 'close'
type ControlHandler = (control: Control) => void
type TitlePointerHandler = (
  event: ReactPointerEvent<HTMLHeadingElement>,
) => void

const symbols: Record<Control, string> = {
  minimize: '_',
  maximize: '□',
  close: '×',
}

type WindowChromeProps = {
  title: string
  controls?: Control[]
  className?: string
  onControl?: ControlHandler
  onTitlePointerDown?: TitlePointerHandler
  onTitlePointerMove?: TitlePointerHandler
  onTitlePointerUp?: TitlePointerHandler
  children: ReactNode
}

export function WindowChrome({
  title,
  controls = ['minimize', 'maximize', 'close'],
  className,
  onControl,
  onTitlePointerDown,
  onTitlePointerMove,
  onTitlePointerUp,
  children,
}: WindowChromeProps) {
  const titleId = useId()
  const classes = [styles.window, className].filter(Boolean).join(' ')

  return (
    <section className={classes} aria-labelledby={titleId}>
      <header className={styles.titlebar}>
        <h2
          id={titleId}
          className={styles.title}
          onPointerDown={onTitlePointerDown}
          onPointerMove={onTitlePointerMove}
          onPointerUp={onTitlePointerUp}
        >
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
      <div className={styles.body}>{children}</div>
    </section>
  )
}
