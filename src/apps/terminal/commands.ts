import { desktopApps, resolveApp } from '@/apps/apps'
import { strings } from '@/strings'
import { formatUptime } from './uptime'

export type TerminalLine =
  | { kind: 'input'; text: string }
  | { kind: 'text' | 'strong' | 'muted' | 'error'; text: string }
  | { kind: 'neofetch'; uptimeMs: number }

export type WindowState = keyof typeof strings.terminal.states

/** An open window as ps and kill see it. */
export type Process = {
  id: string
  pid: number
  app: string
  state: WindowState
}

export type CommandContext = {
  /** the window this terminal is in */
  terminalId: string
  openApp: (app: string) => void
  closeWindow: (id: string) => void
  windows: () => readonly Process[]
  /** what was typed in this terminal, oldest first, this command included */
  history: () => readonly string[]
  restartBoot: () => void
  /** how long the page has been open */
  uptimeMs: () => number
}

export type CommandResult = {
  lines: TerminalLine[]
  /** wipe the screen before printing */
  clear?: boolean
}

type CommandName = keyof typeof strings.terminal.commands

type Command = {
  name: CommandName
  aliases?: readonly string[]
  /** what Tab completes after the command name */
  completes?: 'file' | 'command' | 'window'
  run: (args: string[], context: CommandContext) => CommandResult
}

const t = strings.terminal

const line =
  (kind: 'text' | 'strong' | 'muted' | 'error') =>
  (text: string): TerminalLine => ({ kind, text })
const text = line('text')
const strong = line('strong')
const muted = line('muted')
const error = line('error')
const print = (...lines: TerminalLine[]): CommandResult => ({ lines })

export const commands: readonly Command[] = [
  {
    name: 'help',
    aliases: ['man'],
    completes: 'command',
    run: ([name]) => {
      if (!name) return print(...helpList())

      const command = findCommand(name)
      if (!command) return print(error(`help: ${t.noManual} ${name}`))
      return print(...manual(command))
    },
  },
  {
    name: 'whoami',
    aliases: ['neofetch'],
    run: (_args, context) =>
      print({ kind: 'neofetch', uptimeMs: context.uptimeMs() }),
  },
  {
    name: 'ls',
    run: () => print(text(desktopApps.map((app) => app.label).join('  '))),
  },
  {
    name: 'open',
    completes: 'file',
    run: (args, context) => {
      if (args.length === 0)
        return print(error(`open: ${t.missingFile} open about.txt`))

      const lines: TerminalLine[] = []
      for (const name of args) {
        const app = resolveApp(name)
        if (app) context.openApp(app.id)
        else lines.push(error(`open: ${name}: ${t.noSuchFile}`))
      }
      return print(...lines)
    },
  },
  {
    name: 'cat',
    completes: 'file',
    run: (args) => {
      if (args.length === 0)
        return print(error(`cat: ${t.missingFile} cat about.txt`))
      return print(...args.flatMap(catFile))
    },
  },
  {
    name: 'ps',
    run: (_args, context) =>
      print(
        ...table(
          [...t.psHeader],
          context
            .windows()
            .map((process) => [
              String(process.pid),
              t.states[process.state],
              process.app,
            ]),
        ),
      ),
  },
  {
    name: 'kill',
    completes: 'window',
    run: (args, context) => {
      if (args.length === 0)
        return print(error(`kill: ${t.missingTarget} kill 2`))

      const windows = context.windows()
      const lines: TerminalLine[] = []
      for (const target of args) {
        const process = findProcess(target, windows)
        if (process) context.closeWindow(process.id)
        else lines.push(error(`kill: ${target}: ${t.noSuchWindow}`))
      }
      return print(...lines)
    },
  },
  {
    name: 'history',
    run: (_args, context) => {
      const history = context.history()
      const width = String(history.length).length
      return print(
        ...history.map((entry, index) =>
          text(`  ${String(index + 1).padStart(width)}  ${entry}`),
        ),
      )
    },
  },
  {
    name: 'uptime',
    run: (_args, context) => {
      const count = context.windows().length
      const windows = count === 1 ? 'window' : 'windows'
      return print(
        text(
          `up ${formatUptime(context.uptimeMs())}, ${count} ${windows} open`,
        ),
      )
    },
  },
  {
    name: 'clear',
    run: () => ({ lines: [], clear: true }),
  },
  {
    name: 'reboot',
    aliases: ['boot'],
    run: (_args, context) => {
      context.restartBoot()
      return print()
    },
  },
  {
    name: 'exit',
    run: (_args, context) => {
      context.closeWindow(context.terminalId)
      return print()
    },
  },
]

function findCommand(name: string): Command | undefined {
  return commands.find(
    (command) => command.name === name || command.aliases?.includes(name),
  )
}

function helpList(): TerminalLine[] {
  const rows = commands.map((command) => t.commands[command.name])
  const width = Math.max(...rows.map((row) => row.usage.length))
  return [
    ...rows.map((row) => text(`  ${row.usage.padEnd(width)}   ${row.summary}`)),
    text(''),
    muted(t.helpFooter),
  ]
}

function manual(command: Command): TerminalLine[] {
  const { usage, summary, details, examples } = t.commands[command.name]
  const lines = [
    strong(usage),
    text(`  ${summary}`),
    text(''),
    ...details.map((detail) => text(`  ${detail}`)),
  ]
  if (command.aliases) {
    lines.push(text(''), text(`  ${t.aliases}: ${command.aliases.join(', ')}`))
  }
  lines.push(
    text(''),
    muted(`  ${t.examples}`),
    ...examples.map((example) => text(`    $ ${example}`)),
  )
  return lines
}

function catFile(name: string): TerminalLine[] {
  const app = resolveApp(name)
  if (!app) return [error(`cat: ${name}: ${t.noSuchFile}`)]
  if (app.folder) return [error(`cat: ${app.label}: ${t.isDirectory}`)]
  if (app.id === 'about.txt') return aboutLines()
  return [error(`cat: ${app.label}: ${t.notText}`)]
}

function aboutLines(): TerminalLine[] {
  const about = strings.about
  return [
    strong(about.name),
    text(about.role),
    text(''),
    text(about.bio),
    text(''),
    text(`${about.email} · ${about.handle}`),
  ]
}

function findProcess(
  target: string,
  windows: readonly Process[],
): Process | undefined {
  if (/^\d+$/.test(target)) {
    return windows.find((process) => process.pid === Number(target))
  }
  const app = resolveApp(target)
  return windows.find((process) => process.app === app?.id)
}

/** Columns padded to the widest cell, the header dimmed. */
function table(header: string[], rows: string[][]): TerminalLine[] {
  const widths = header.map((cell, column) =>
    Math.max(cell.length, ...rows.map((row) => row[column].length)),
  )
  const format = (row: string[]) =>
    `  ${row.map((cell, column) => cell.padEnd(widths[column])).join('   ')}`.trimEnd()
  return [muted(format(header)), ...rows.map((row) => text(format(row)))]
}

function tokenize(input: string): string[] {
  return input.trim().split(/\s+/).filter(Boolean)
}

export function runCommand(
  input: string,
  context: CommandContext,
): CommandResult {
  const [name, ...args] = tokenize(input)
  if (!name) return print()

  const command = findCommand(name)
  if (!command) return print(error(`${name}: ${t.notFound}`))

  return command.run(args, context)
}

export type Expansion = { command: string } | { error: string }

/** Turns !! and !n into the command they point at, like a shell does. */
export function expandHistory(
  input: string,
  history: readonly string[],
): Expansion {
  const event = /^!(!|\d+)$/.exec(input.trim())?.[1]
  if (!event) return { command: input }

  const command = event === '!' ? history.at(-1) : history[Number(event) - 1]
  if (command === undefined) {
    return { error: `${input.trim()}: ${t.noSuchEvent}` }
  }
  return { command }
}

export type Completion = {
  value: string
  /** every match, when there is more than one */
  options: string[]
}

const commandNames = commands.flatMap((command) => [
  command.name,
  ...(command.aliases ?? []),
])

/**
 * Tab completion for a command name, then for what the command takes:
 * a file, another command or an open window.
 */
export function complete(
  input: string,
  openWindows: readonly string[] = [],
): Completion {
  const parts = input.split(/\s+/)
  if (parts.length === 1) {
    return completeWord(parts[0], commandNames, (word) => word)
  }

  const kind = findCommand(parts[0])?.completes
  if (!kind) return { value: input, options: [] }

  const candidates = {
    file: desktopApps.map((app) => app.label),
    command: commandNames,
    window: openWindows,
  }[kind]
  const head = parts.slice(0, -1).join(' ')
  return completeWord(
    parts.at(-1) ?? '',
    candidates,
    (word) => `${head} ${word}`,
  )
}

function completeWord(
  word: string,
  candidates: readonly string[],
  build: (word: string) => string,
): Completion {
  const matches = candidates.filter((candidate) => candidate.startsWith(word))
  if (matches.length === 0) return { value: build(word), options: [] }
  if (matches.length === 1) {
    const [match] = matches
    // a folder keeps its slash, so no space after it
    return {
      value: build(match.endsWith('/') ? match : `${match} `),
      options: [],
    }
  }

  return { value: build(commonPrefix(matches)), options: matches }
}

function commonPrefix(words: string[]): string {
  return words.reduce((prefix, word) => {
    let length = 0
    while (length < prefix.length && prefix[length] === word[length]) length++
    return prefix.slice(0, length)
  })
}
