import { desktopApps, resolveApp } from '@/apps/apps'
import { createProjectAssets } from '@/content/assets'
import { findProject, projects } from '@/content/registry'
import { hasStats } from '@/content/stats'
import { about, experience, now } from '@/content/texts'
import { build, shortCommit } from '@/build'
import { strings } from '@/strings'
import { formatUptime, systemInfo, systemTitle } from './system'

export type TerminalLine =
  | { kind: 'input'; text: string }
  | { kind: 'text' | 'strong' | 'muted' | 'error'; text: string }
  | { kind: 'neofetch'; user: string; uptimeMs: number }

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
  openProject: (slug: string) => void
  /** the statistics window of a project, in one of its views */
  openStats: (slug: string, view?: string) => void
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
  completes?: 'file' | 'command' | 'window' | 'stats'
  /** stdin holds what the command before it in a pipe printed */
  run: (
    args: string[],
    context: CommandContext,
    stdin?: readonly string[],
  ) => CommandResult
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
    run: () => print(text(t.user)),
  },
  {
    name: 'uname',
    run: ([option, ...rest]) => {
      if (option === undefined) return print(text(t.system))
      if (option !== '-a' || rest.length > 0) {
        return print(error(`uname: ${t.unknownOption} uname -a`))
      }
      return print(
        text(
          [t.system, t.host, shortCommit, build.builtAt, 'browser'].join(' '),
        ),
        muted(t.unameHint),
      )
    },
  },
  {
    name: 'neofetch',
    run: (_args, context, stdin) =>
      print({
        kind: 'neofetch',
        user: stdin?.find((entry) => entry.trim())?.trim() ?? t.user,
        uptimeMs: context.uptimeMs(),
      }),
  },
  {
    name: 'ls',
    completes: 'file',
    run: (args) => {
      if (args.length === 0) {
        return print(text(desktopApps.map((app) => app.label).join('  ')))
      }
      return print(...args.flatMap(listFile))
    },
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
        const project = app ? undefined : resolveProject(name)
        if (app) context.openApp(app.id)
        else if (project) context.openProject(project)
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
      return print(
        ...args
          .flatMap(catFile)
          .map((line) => (isError(line) ? error(`cat: ${line.text}`) : line)),
      )
    },
  },
  {
    name: 'grep',
    completes: 'file',
    run: ([pattern, ...files], _context, stdin) => {
      if (!pattern) {
        return print(error(`grep: ${t.missingPattern} ps | grep terminal`))
      }

      const read = files.flatMap(catFile)
      const errors = read
        .filter(isError)
        .map((line) => error(`grep: ${line.text}`))
      const source = files.length > 0 ? toText(read.filter(isOutput)) : stdin
      if (!source) return print(error(`grep: ${t.nothingToSearch}`))

      const needle = pattern.toLowerCase()
      return print(
        ...errors,
        ...source
          .filter((entry) => entry.toLowerCase().includes(needle))
          .map(text),
      )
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
    name: 'stats',
    completes: 'stats',
    run: (args, context) => {
      const { project, view, error: problem } = parseStatsArgs(args)
      if (problem) return print(error(`stats: ${problem}`))
      if (!project)
        return print(error(`stats: ${t.missingProject} stats murha-me`))

      const slug = resolveProject(project)
      if (!slug) return print(error(`stats: ${project}: ${t.noSuchFile}`))
      if (!hasStats(slug)) {
        return print(error(`stats: ${slug}: ${t.noStats} ${slug}`))
      }
      context.openStats(slug, view)
      return print()
    },
  },
  {
    name: 'now',
    run: () => print(...nowLines()),
  },
  {
    name: 'contact',
    run: () => print(...contactLines()),
  },
  {
    name: 'cv',
    run: (_args, context) => {
      context.openApp('cv.pdf')
      return print(muted(t.cvOpened))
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
    ...t.helpFooter.map(muted),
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

/** The projects folder, as ls prints it: projects/ */
const PROJECTS_DIR = desktopApps.find((app) => app.id === 'projects')!.label

/**
 * A project by its folder, the way a shell would take it: minibank,
 * minibank/ or projects/minibank. Read from content/projects, so a new
 * project works here without touching the terminal.
 */
function resolveProject(name: string): string | undefined {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(new RegExp(`^${PROJECTS_DIR}`), '')
    .replace(/\/+$/, '')
  return findProject(slug)?.slug
}

function listFile(name: string): TerminalLine | TerminalLine[] {
  const app = resolveApp(name)
  if (app?.id === 'projects') {
    return text(projects.map((project) => `${project.slug}/`).join('  '))
  }
  if (app?.id === 'experience') return experienceLines()
  if (app) return text(app.label)

  const project = resolveProject(name)
  if (project) return text(projectFiles(project).join('  '))
  return error(`ls: ${name}: ${t.noSuchFile}`)
}

/**
 * What a project folder holds, as ls shows it: a stats.json in it means
 * the project has statistics.
 */
function projectFiles(slug: string): string[] {
  const project = findProject(slug)!
  const assets = createProjectAssets(project)
  return [
    'project.json',
    project.cover,
    ...(assets.case ? ['case.md'] : []),
    ...(assets.gallery.length > 0 ? ['gallery/'] : []),
    ...(hasStats(slug) ? ['stats.json'] : []),
  ]
}

const VIEW_FLAG = '--view'
/** the views by name, without loading the code that draws them */
const VIEW_NAMES = Object.keys(strings.stats.views)

/** stats <project> [--view <name>], the flag before or after the name */
function parseStatsArgs(args: string[]): {
  project?: string
  view?: string
  error?: string
} {
  let project: string | undefined
  let view: string | undefined

  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === VIEW_FLAG || arg.startsWith(`${VIEW_FLAG}=`)) {
      view = arg === VIEW_FLAG ? args[++i] : arg.slice(VIEW_FLAG.length + 1)
      if (!view || !VIEW_NAMES.includes(view)) {
        return {
          error: `${VIEW_FLAG}: ${t.noSuchView} ${VIEW_NAMES.join(', ')}`,
        }
      }
    } else if (!project) {
      project = arg
    }
  }
  return { project, view }
}

/** The projects that have statistics, for Tab after stats. */
function statsProjects(): string[] {
  return projects
    .filter((project) => hasStats(project.slug))
    .map((project) => project.slug)
}

function catFile(name: string): TerminalLine[] {
  const app = resolveApp(name)
  const project = app ? undefined : resolveProject(name)
  if (project) return [error(`${project}/: ${t.isDirectory}`)]
  if (!app) return [error(`${name}: ${t.noSuchFile}`)]
  if (app.folder) return [error(`${app.label}: ${t.isDirectory}`)]
  if (app.id === 'about.txt') return aboutLines()
  if (app.id === 'achievements.txt') return achievementsLines()
  if (app.id === 'now.json') return nowLines()
  return [error(`${app.label}: ${t.notText}`)]
}

function aboutLines(): TerminalLine[] {
  return [
    strong(about.name),
    text(about.role),
    ...about.bio.flatMap((paragraph) => [text(''), text(paragraph)]),
    text(''),
    text(about.speaks),
  ]
}

/** now.json as key and value, the keys padded to one width. */
function nowLines(): TerminalLine[] {
  const { rows } = strings.now
  const facts: [string, string | undefined][] = [
    [rows.studying, now.studying],
    [rows.workingOn, now.workingOn],
    [rows.learning, now.learning.join(' · ')],
    [rows.lookingFor, now.lookingFor],
  ]
  return pairs(
    facts.filter((fact): fact is [string, string] => Boolean(fact[1])),
  )
}

/** ls experience/: an entry a line, newest first, like the window. */
function experienceLines(): TerminalLine[] {
  return pairs(
    experience.map((entry): [string, string] => [
      entry.period,
      `${entry.title} · ${entry.place}`,
    ]),
  )
}

/** The address and the links of contact, to copy from right here. */
function contactLines(): TerminalLine[] {
  const { email, mailLabel, links } = strings.contact
  return [
    ...pairs([
      [mailLabel, email],
      ...links.map((link): [string, string] => [link.label, link.href]),
    ]),
    text(''),
    muted(t.contactWindow),
  ]
}

function pairs(rows: [string, string][]): TerminalLine[] {
  const width = Math.max(...rows.map(([name]) => name.length))
  return rows.map(([name, value]) => text(`${name.padEnd(width)}   ${value}`))
}

function achievementsLines(): TerminalLine[] {
  const { items, inProgress } = strings.achievements
  return items.flatMap((item) => {
    const title = item.inProgress ? `${item.title} ${inProgress}` : item.title
    return [text(`- ${title}`), ...(item.href ? [text(`  ${item.href}`)] : [])]
  })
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

const isError = (line: TerminalLine): line is { kind: 'error'; text: string } =>
  line.kind === 'error'
const isOutput = (line: TerminalLine) => !isError(line)

/** What a command printed, as the plain lines a pipe passes on. */
function toText(lines: TerminalLine[]): string[] {
  return lines.flatMap((line) => {
    if (line.kind !== 'neofetch') return [line.text]

    const title = systemTitle(line.user)
    return [
      title,
      '-'.repeat(title.length),
      ...systemInfo(line.uptimeMs).map(([key, value]) => `${key}: ${value}`),
    ]
  })
}

function runOne(
  input: string,
  context: CommandContext,
  stdin?: readonly string[],
): CommandResult {
  const [name, ...args] = tokenize(input)
  if (!name) return print()

  const command = findCommand(name)
  if (!command) return print(error(`${name}: ${t.notFound}`))

  return command.run(args, context, stdin)
}

/**
 * After ls, open, cat, grep or kill a | that is followed by a name rather than
 * a command lists one more name, as the usage reads: kill 1|terminal
 * closes both windows instead of piping into a command that does not exist.
 */
function joinNames(parts: string[]): string[] {
  return parts.reduce<string[]>((stages, part) => {
    const previous = stages.at(-1)
    const takes =
      previous && findCommand(tokenize(previous)[0] ?? '')?.completes
    const [name] = tokenize(part)
    // contact and cv are commands and files too: after these, a file
    const isName = !findCommand(name) || resolveApp(name) !== undefined
    if ((takes === 'file' || takes === 'window') && isName) {
      stages[stages.length - 1] = `${previous} ${part}`
    } else {
      stages.push(part)
    }
    return stages
  }, [])
}

/**
 * Runs a command line. With pipes every command gets what the one before
 * it printed; errors go straight to the screen, like stderr.
 */
export function runCommand(
  input: string,
  context: CommandContext,
): CommandResult {
  const parts = input.split('|')
  if (parts.length > 1 && parts.some((part) => !part.trim())) {
    return print(error(`msh: ${t.pipeSyntax}`))
  }
  const stages = joinNames(parts)

  const errors: TerminalLine[] = []
  let stdin: string[] | undefined
  let result = print()
  stages.forEach((stage, index) => {
    result = runOne(stage, context, stdin)
    if (index === stages.length - 1) return

    errors.push(...result.lines.filter(isError))
    stdin = toText(result.lines.filter(isOutput))
  })

  return { ...result, lines: [...errors, ...result.lines] }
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
  // only the command after the last pipe is completed
  const pipe = input.lastIndexOf('|')
  if (pipe >= 0) {
    const rest = input.slice(pipe + 1)
    const lead = input.slice(0, pipe + 1) + /^\s*/.exec(rest)![0]
    const completion = complete(rest.trimStart(), openWindows)
    return { ...completion, value: lead + completion.value }
  }

  const parts = input.split(/\s+/)
  if (parts.length === 1) {
    return completeWord(parts[0], commandNames, (word) => word)
  }

  const kind = findCommand(parts[0])?.completes
  if (!kind) return { value: input, options: [] }

  const word = parts.at(-1) ?? ''
  const afterFlag = kind === 'stats' && parts.at(-2) === VIEW_FLAG
  const candidates = afterFlag
    ? VIEW_NAMES
    : {
        file: fileNames(word),
        command: commandNames,
        window: openWindows,
        stats: statsProjects(),
      }[kind]
  const head = parts.slice(0, -1).join(' ')
  return completeWord(word, candidates, (match) => `${head} ${match}`)
}

/** Names on the desktop, or the project folders once inside projects/. */
function fileNames(word: string): string[] {
  if (word.startsWith(PROJECTS_DIR)) {
    return projects.map((project) => `${PROJECTS_DIR}${project.slug}/`)
  }
  return desktopApps.map((app) => app.label)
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
