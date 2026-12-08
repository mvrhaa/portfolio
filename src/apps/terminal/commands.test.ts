import { describe, expect, it, vi } from 'vitest'
import {
  commands,
  complete,
  expandHistory,
  runCommand,
  type CommandContext,
  type Process,
} from './commands'

const openWindows: Process[] = [
  { id: 'about-id', pid: 1, app: 'about.txt', state: 'open' },
  { id: 'terminal-id', pid: 2, app: 'terminal', state: 'active' },
  { id: 'projects-id', pid: 4, app: 'projects', state: 'minimized' },
]

function makeContext(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    terminalId: 'terminal-id',
    openApp: vi.fn(),
    closeWindow: vi.fn(),
    windows: () => openWindows,
    history: () => ['whoami', 'ls'],
    restartBoot: vi.fn(),
    uptimeMs: () => 150_000,
    ...overrides,
  }
}

const texts = (input: string, context = makeContext()) =>
  runCommand(input, context).lines.map((line) =>
    'text' in line ? line.text : line.kind,
  )

describe('runCommand', () => {
  it('prints nothing for empty input', () => {
    expect(runCommand('   ', makeContext())).toEqual({ lines: [] })
  })

  it('reports an unknown command and points to help', () => {
    expect(runCommand('sudo rm -rf /', makeContext()).lines).toEqual([
      { kind: 'error', text: "sudo: command not found, try 'help'" },
    ])
  })

  it('has no date or echo any more', () => {
    expect(texts('date')).toEqual(["date: command not found, try 'help'"])
    expect(texts('echo hi')).toEqual(["echo: command not found, try 'help'"])
  })

  it('lists every command with what it is for', () => {
    const help = texts('help')

    expect(help).toHaveLength(commands.length + 2)
    expect(help.join('\n')).toMatch(/kill <pid\|name…>\s+close windows/)
    expect(help.at(-1)).toContain('help <command> explains one')
  })

  it('explains one command with its aliases and examples', () => {
    const lines = runCommand('man whoami', makeContext()).lines

    expect(lines[0]).toEqual({ kind: 'strong', text: 'whoami' })
    expect(lines.map((line) => ('text' in line ? line.text : ''))).toEqual(
      expect.arrayContaining(['  also works as: neofetch', '    $ whoami']),
    )
    expect(texts('help nope')).toEqual(['help: no help for nope'])
  })

  it('shows the system card for whoami and neofetch', () => {
    const card = { kind: 'neofetch', uptimeMs: 150_000 }

    expect(runCommand('whoami', makeContext()).lines).toEqual([card])
    expect(runCommand('neofetch', makeContext()).lines).toEqual([card])
  })

  it('opens several windows by name or a short alias', () => {
    const context = makeContext()

    expect(texts('open about projects/ CV.PDF nope', context)).toEqual([
      'open: nope: no such file, see ls',
    ])
    expect(context.openApp).toHaveBeenNthCalledWith(1, 'about.txt')
    expect(context.openApp).toHaveBeenNthCalledWith(2, 'projects')
    expect(context.openApp).toHaveBeenNthCalledWith(3, 'cv.pdf')
    expect(texts('open')).toEqual([
      'open: missing file name, e.g. open about.txt',
    ])
  })

  it('prints text files with cat and refuses the rest', () => {
    expect(texts('cat about.txt')[0]).toBe('Ruslan Murha')
    expect(texts('cat projects cv.pdf')).toEqual([
      "cat: projects/: is a directory, try 'open'",
      "cat: cv.pdf: is not a text file, try 'open'",
    ])
  })

  it('lists the desktop with ls', () => {
    expect(texts('ls')).toEqual([
      'projects/  experience/  about.txt  terminal  contact  cv.pdf',
    ])
  })

  it('lists open windows as processes', () => {
    expect(texts('ps')).toEqual([
      '  PID   STATE       NAME',
      '  1     open        about.txt',
      '  2     active      terminal',
      '  4     minimized   projects',
    ])
  })

  it('kills windows by pid or name', () => {
    const context = makeContext()

    expect(texts('kill 4 about 9', context)).toEqual([
      'kill: 9: no such window, see ps',
    ])
    expect(context.closeWindow).toHaveBeenNthCalledWith(1, 'projects-id')
    expect(context.closeWindow).toHaveBeenNthCalledWith(2, 'about-id')
    expect(texts('kill')).toEqual(['kill: missing pid or name, e.g. kill 2'])
  })

  it('numbers the history', () => {
    expect(texts('history')).toEqual(['  1  whoami', '  2  ls'])
  })

  it('tells how long the visit lasts', () => {
    expect(texts('uptime')).toEqual(['up 2 mins, 3 windows open'])
  })

  it('clears, reboots and exits through the context', () => {
    const context = makeContext()

    expect(runCommand('clear', context).clear).toBe(true)
    runCommand('reboot', context)
    runCommand('boot', context)
    runCommand('exit', context)

    expect(context.restartBoot).toHaveBeenCalledTimes(2)
    expect(context.closeWindow).toHaveBeenCalledWith('terminal-id')
  })
})

describe('expandHistory', () => {
  const history = ['whoami', 'ls', 'ps']

  it('runs the last command for !! and number n for !n', () => {
    expect(expandHistory('!!', history)).toEqual({ command: 'ps' })
    expect(expandHistory(' !2 ', history)).toEqual({ command: 'ls' })
  })

  it('leaves other input alone', () => {
    expect(expandHistory('open about', history)).toEqual({
      command: 'open about',
    })
  })

  it('reports a number that is not in the history', () => {
    expect(expandHistory('!7', history)).toEqual({
      error: '!7: event not found, see history',
    })
    expect(expandHistory('!!', [])).toEqual({
      error: '!!: event not found, see history',
    })
  })
})

describe('complete', () => {
  it('completes a unique command name or alias', () => {
    expect(complete('wh')).toEqual({ value: 'whoami ', options: [] })
    expect(complete('neo')).toEqual({ value: 'neofetch ', options: [] })
  })

  it('shows every match when the start is shared', () => {
    expect(complete('c')).toEqual({ value: 'c', options: ['cat', 'clear'] })
    expect(complete('h')).toEqual({ value: 'h', options: ['help', 'history'] })
  })

  it('completes the last file name after open and cat', () => {
    expect(complete('open ab')).toEqual({
      value: 'open about.txt ',
      options: [],
    })
    expect(complete('open about.txt pro')).toEqual({
      value: 'open about.txt projects/',
      options: [],
    })
    expect(complete('open c')).toEqual({
      value: 'open c',
      options: ['contact', 'cv.pdf'],
    })
  })

  it('completes commands after help and open windows after kill', () => {
    expect(complete('help ki')).toEqual({ value: 'help kill ', options: [] })
    expect(complete('kill ab', ['about.txt', 'terminal'])).toEqual({
      value: 'kill about.txt ',
      options: [],
    })
  })

  it('leaves input alone when there is nothing to complete', () => {
    expect(complete('ls pro')).toEqual({ value: 'ls pro', options: [] })
    expect(complete('zzz')).toEqual({ value: 'zzz', options: [] })
  })
})
