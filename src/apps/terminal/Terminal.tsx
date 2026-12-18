import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { openProject } from '@/apps/openProject'
import { reboot } from '@/desktop/reboot'
import { openStats } from '@/stats/openStats'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'
import { strings } from '@/strings'
import { useWindowStore } from '@/wm/windowStore'
import {
  complete,
  expandHistory,
  runCommand,
  type CommandContext,
  type Process,
  type TerminalLine,
} from './commands'
import { Neofetch } from './Neofetch'
import styles from './Terminal.module.css'

const INTRO = strings.terminal.intro
/** every letter of the intro is typed and Enter is pressed */
const INTRO_DONE = INTRO.length + 1

/** a beat before the first key, an even pace, a beat before Enter */
function introDelay(step: number) {
  if (step === 0) return 450
  if (step === INTRO.length) return 260
  return 60
}

const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta'])

const uptimeMs = () => performance.now()

function processes(): Process[] {
  const { windows, activeWindowId } = useWindowStore.getState()
  return [...windows]
    .sort((a, b) => a.pid - b.pid)
    .map((window) => ({
      id: window.id,
      pid: window.pid,
      app: window.app,
      state: window.minimized
        ? 'minimized'
        : window.id === activeWindowId
          ? 'active'
          : 'open',
    }))
}

function makeContext(
  terminalId: string,
  history: readonly string[],
): CommandContext {
  return {
    terminalId,
    openApp: (app) => useWindowStore.getState().openWindow(app),
    openProject: (slug) => openProject(slug),
    openStats: (slug, view) => openStats(slug, view),
    closeWindow: (id) => useWindowStore.getState().closeWindow(id),
    windows: processes,
    history: () => history,
    restartBoot: reboot,
    uptimeMs,
  }
}

/** what the intro prints once it has typed whoami | neofetch */
function greeting(terminalId: string): TerminalLine[] {
  const result = runCommand(INTRO, makeContext(terminalId, [INTRO]))
  return [
    { kind: 'input', text: INTRO },
    ...result.lines,
    { kind: 'muted', text: strings.terminal.hint },
  ]
}

type TerminalProps = {
  windowId: string
  active: boolean
}

export function Terminal({ windowId, active }: TerminalProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [introStep, setIntroStep] = useState(() =>
    reducedMotion ? INTRO_DONE : 0,
  )
  const [lines, setLines] = useState(() => greeting(windowId))
  const [value, setValue] = useState('')
  const [history, setHistory] = useState<string[]>([INTRO])
  const historyIndex = useRef<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const introDone = introStep >= INTRO_DONE

  // the terminal types whoami | neofetch by itself every time it opens
  useEffect(() => {
    if (introDone) return
    const timer = setTimeout(
      () => setIntroStep((step) => step + 1),
      introDelay(introStep),
    )
    return () => clearTimeout(timer)
  }, [introStep, introDone])

  useEffect(() => {
    const screen = screenRef.current
    if (screen) screen.scrollTop = screen.scrollHeight
  }, [lines, introDone])

  useEffect(() => {
    if (active) inputRef.current?.focus({ preventScroll: true })
  }, [active])

  function submit() {
    const input = value
    const echo: TerminalLine = { kind: 'input', text: input }
    historyIndex.current = null
    setValue('')

    const expansion = expandHistory(input, history)
    if ('error' in expansion) {
      setLines((previous) => [
        ...previous,
        echo,
        { kind: 'error', text: expansion.error },
      ])
      return
    }

    // like a shell, !! shows the command it stands for before running it
    const { command } = expansion
    const shown: TerminalLine[] =
      command === input ? [] : [{ kind: 'text', text: command }]
    const nextHistory = command.trim() ? [...history, command] : history
    setHistory(nextHistory)

    const result = runCommand(command, makeContext(windowId, nextHistory))
    setLines((previous) =>
      result.clear ? [] : [...previous, echo, ...shown, ...result.lines],
    )
  }

  function browseHistory(step: -1 | 1) {
    if (history.length === 0) return

    const current = historyIndex.current ?? history.length
    const next = Math.min(history.length, Math.max(0, current + step))
    historyIndex.current = next === history.length ? null : next
    setValue(history[next] ?? '')
  }

  function completeInput() {
    const openWindows = processes().map((process) => process.app)
    const completion = complete(value, openWindows)
    setValue(completion.value)
    if (completion.options.length > 0) {
      setLines((previous) => [
        ...previous,
        { kind: 'input', text: value },
        { kind: 'text', text: completion.options.join('  ') },
      ])
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // nothing to complete, or Shift held: Tab moves on like anywhere else,
    // so the keyboard is never stuck in the terminal
    const leaving =
      event.key === 'Tab' && (event.shiftKey || !introDone || value === '')
    if (leaving) return

    if (!introDone) {
      // any key skips the typing
      if (MODIFIER_KEYS.has(event.key)) return
      event.preventDefault()
      setIntroStep(INTRO_DONE)
      return
    }

    if (event.key === 'Enter') {
      submit()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      browseHistory(-1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      browseHistory(1)
    } else if (event.key === 'Tab') {
      event.preventDefault()
      completeInput()
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault()
      setLines([])
    }
  }

  function focusInput(event: MouseEvent<HTMLDivElement>) {
    // let people select and copy output; a plain click puts the caret back
    if (event.target instanceof HTMLAnchorElement) return
    if (!globalThis.getSelection()?.isCollapsed) return
    inputRef.current?.focus({ preventScroll: true })
  }

  return (
    <div ref={screenRef} className={styles.terminal} onClick={focusInput}>
      <div className={styles.output} role="log" aria-live="polite">
        {introDone &&
          lines.map((line, index) => <Line key={index} line={line} />)}
      </div>
      <label className={styles.inputRow}>
        <span className={styles.prompt}>{strings.terminal.prompt}</span>
        <input
          ref={inputRef}
          className={styles.input}
          value={introDone ? value : INTRO.slice(0, introStep)}
          readOnly={!introDone}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={strings.terminal.inputLabel}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </label>
    </div>
  )
}

const lineClass = {
  text: styles.line,
  strong: styles.strong,
  muted: styles.muted,
  error: styles.error,
}

function Line({ line }: { line: TerminalLine }) {
  if (line.kind === 'neofetch') {
    return <Neofetch user={line.user} uptimeMs={line.uptimeMs} />
  }

  if (line.kind === 'input') {
    return (
      <p className={styles.line}>
        <span className={styles.prompt}>{strings.terminal.prompt}</span>{' '}
        {line.text}
      </p>
    )
  }

  return <p className={lineClass[line.kind]}>{line.text || ' '}</p>
}
