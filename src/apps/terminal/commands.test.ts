import { describe, expect, it, vi } from 'vitest'
import { build, shortCommit } from '@/build'
import { projects } from '@/content/registry'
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
    openProject: vi.fn(),
    openStats: vi.fn(),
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

    expect(help).toHaveLength(commands.length + 3)
    expect(help.join('\n')).toMatch(/kill <pid or name…>\s+close windows/)
    expect(help.at(-1)).toContain('help <command> explains one')
  })

  it('explains one command with its aliases and examples', () => {
    const lines = runCommand('man reboot', makeContext()).lines

    expect(lines[0]).toEqual({ kind: 'strong', text: 'reboot' })
    expect(lines.map((line) => ('text' in line ? line.text : ''))).toEqual(
      expect.arrayContaining(['  also works as: boot', '    $ reboot']),
    )
    expect(texts('help nope')).toEqual(['help: no help for nope'])
  })

  it('names the system with uname, and tells all with -a', () => {
    expect(texts('uname')).toEqual(['MurhaOS'])
    expect(texts('uname -a')).toEqual([
      `MurhaOS murha.me ${shortCommit} ${build.builtAt} browser`,
      'open system.info for the image, the checks and the scans',
    ])
    expect(texts('uname -x')).toEqual(['uname: unknown option, try uname -a'])
  })

  it('prints the visitor for whoami and the card for neofetch', () => {
    expect(texts('whoami')).toEqual(['guest'])
    expect(runCommand('neofetch', makeContext()).lines).toEqual([
      { kind: 'neofetch', user: 'guest', uptimeMs: 150_000 },
    ])
  })

  it('opens several windows by name or a short alias', () => {
    const context = makeContext()

    expect(texts('open about projects/ CONTACT nope', context)).toEqual([
      'open: nope: no such file, see ls',
    ])
    expect(context.openApp).toHaveBeenNthCalledWith(1, 'about.txt')
    expect(context.openApp).toHaveBeenNthCalledWith(2, 'projects')
    expect(context.openApp).toHaveBeenNthCalledWith(3, 'contact')
    expect(texts('open')).toEqual([
      'open: missing file name, e.g. open about.txt',
    ])
  })

  it('prints text files with cat and refuses the rest', () => {
    expect(texts('cat about.txt')[0]).toBe('Ruslan Murha')
    expect(texts('cat projects contact')).toEqual([
      "cat: projects/: is a directory, try 'open'",
      "cat: contact: is not a text file, try 'open'",
    ])
  })

  it('prints the achievements with their credly links', () => {
    expect(texts('cat achievements')).toEqual([
      '- 1st place, Quantum Optimization track, IBM Qiskit Fall Fest 2026',
      '- AWS Academy Graduate, Cloud Foundations',
      '  https://www.credly.com/go/WZQGixyS',
      '- IBM SkillsBuild, Cybersecurity Fundamentals',
      '  https://www.credly.com/badges/309205c8-b747-41ba-9841-b37fa36c0089',
      '- Red Hat Academy, Linux Fundamentals',
      '  https://www.credly.com/badges/90508b1b-481d-4329-9330-f6867c31f199',
      '- AWS Academy Graduate, Cloud Architecting',
      '  https://www.credly.com/badges/1bb9fc62-f1d2-4bee-8ee5-e5fd3b99cf92',
    ])
  })

  it('lists the desktop with ls', () => {
    expect(texts('ls')).toEqual([
      'projects/  experience/  about.txt  terminal  contact  achievements.txt  cv.pdf  now.json  system.info',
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

describe('pipes and grep', () => {
  it('passes whoami into neofetch for the title', () => {
    expect(runCommand('whoami | neofetch', makeContext()).lines).toEqual([
      { kind: 'neofetch', user: 'guest', uptimeMs: 150_000 },
    ])
  })

  it('filters what the command before it printed', () => {
    expect(texts('ps | grep TERM')).toEqual(['  2     active      terminal'])
    expect(texts('neofetch | grep uptime')).toEqual(['Uptime: 2 mins'])
    expect(texts('neofetch | grep stack')).toEqual([
      'Stack: AWS Docker Linux Python Java',
    ])
    expect(texts('help | grep window')).toEqual([
      expect.stringMatching(/^ {2}open <file…>/),
      expect.stringMatching(/^ {2}ps /),
      expect.stringMatching(/^ {2}kill /),
    ])
  })

  it('searches text files by name', () => {
    expect(texts('grep quantum about.txt nope')).toEqual([
      'grep: nope: no such file, see ls',
      "Besides security, I'm also interested in software engineering and quantum computing.",
    ])
  })

  it('explains what grep is missing', () => {
    expect(texts('grep')).toEqual([
      'grep: missing text to look for, e.g. ps | grep terminal',
    ])
    expect(texts('grep x')).toEqual([
      'grep: nothing to search: pipe text in or name a file',
    ])
  })

  it('reads a | before a name as one more name for ls, open, cat and kill', () => {
    const context = makeContext()

    expect(texts('kill 1|terminal', context)).toEqual([])
    expect(context.closeWindow).toHaveBeenNthCalledWith(1, 'about-id')
    expect(context.closeWindow).toHaveBeenNthCalledWith(2, 'terminal-id')

    expect(texts('open about | contact', context)).toEqual([])
    expect(context.openApp).toHaveBeenCalledWith('contact')
    // a pipe into contact after a command that takes no names
    expect(texts('whoami | contact')[0]).toMatch(/^gmail/)

    expect(texts('cat about.txt|grep quantum')).toEqual([
      "Besides security, I'm also interested in software engineering and quantum computing.",
    ])
    expect(texts('ls | about.txt')).toEqual(['about.txt'])
    expect(texts('whoami | about.txt')).toEqual([
      "about.txt: command not found, try 'help'",
    ])
  })

  it('shows errors from any stage and refuses an empty one', () => {
    expect(texts('nope | grep a')).toEqual([
      "nope: command not found, try 'help'",
    ])
    expect(texts('ls |')).toEqual(["msh: syntax error near '|'"])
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
    expect(complete('c')).toEqual({
      value: 'c',
      options: ['cat', 'contact', 'cv', 'clear'],
    })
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
    expect(complete('open ')).toEqual({
      value: 'open ',
      options: [
        'projects/',
        'experience/',
        'about.txt',
        'terminal',
        'contact',
        'achievements.txt',
        'cv.pdf',
        'now.json',
        'system.info',
      ],
    })
  })

  it('completes the command after the last pipe', () => {
    expect(complete('whoami | neo')).toEqual({
      value: 'whoami | neofetch ',
      options: [],
    })
    expect(complete('ps |gr')).toEqual({ value: 'ps |grep ', options: [] })
  })

  it('completes commands after help and open windows after kill', () => {
    expect(complete('help ki')).toEqual({ value: 'help kill ', options: [] })
    expect(complete('kill ab', ['about.txt', 'terminal'])).toEqual({
      value: 'kill about.txt ',
      options: [],
    })
  })

  it('goes into projects/ to complete a project folder', () => {
    expect(complete('ls pro')).toEqual({ value: 'ls projects/', options: [] })
    expect(complete('open projects/')).toEqual({
      value: 'open projects/',
      options: projects.map((project) => `projects/${project.slug}/`),
    })
    expect(complete('open projects/m')).toEqual({
      value: 'open projects/m',
      options: projects
        .filter((project) => project.slug.startsWith('m'))
        .map((project) => `projects/${project.slug}/`),
    })
    expect(complete('open projects/minibank')).toEqual({
      value: 'open projects/minibank/',
      options: [],
    })
  })

  it('leaves input alone when there is nothing to complete', () => {
    expect(complete('whoami pro')).toEqual({ value: 'whoami pro', options: [] })
    expect(complete('zzz')).toEqual({ value: 'zzz', options: [] })
  })
})

describe('projects in the terminal', () => {
  it('lists the project folders with ls projects', () => {
    const folders = projects.map((project) => `${project.slug}/`).join('  ')

    expect(texts('ls projects')).toEqual([folders])
    expect(texts('ls projects/')).toEqual([folders])
    expect(texts('ls nope')).toEqual(['ls: nope: no such file, see ls'])
  })

  it('opens a project card by its folder name', () => {
    const context = makeContext()

    runCommand('open minibank curvelq/ projects/phantasm', context)

    expect(context.openProject).toHaveBeenCalledTimes(3)
    expect(vi.mocked(context.openProject).mock.calls).toEqual([
      ['minibank'],
      ['curvelq'],
      ['phantasm'],
    ])
    expect(context.openApp).not.toHaveBeenCalled()
  })

  it('still opens the explorer for projects and refuses unknown projects', () => {
    const context = makeContext()

    expect(texts('open projects project-99', context)).toEqual([
      'open: project-99: no such file, see ls',
    ])
    expect(context.openApp).toHaveBeenCalledWith('projects')
    expect(context.openProject).not.toHaveBeenCalled()
  })

  it('lists the files of a project, stats.json among them', () => {
    expect(texts('ls murha-me')).toEqual([
      'project.json  cover.webp  case.md  stats.json',
    ])
    expect(texts('ls projects/osint-recon/')).toEqual([
      'project.json  cover.webp  case.md  gallery/  stats.json',
    ])
  })

  it('treats a project as a folder in cat', () => {
    expect(texts('cat minibank')).toEqual([
      "cat: minibank/: is a directory, try 'open'",
    ])
  })
})

describe('stats', () => {
  it('opens the statistics of a project, in a view if one is named', () => {
    const context = makeContext()

    expect(texts('stats murha-me', context)).toEqual([])
    expect(texts('stats projects/murha-me/ --view lanes', context)).toEqual([])
    expect(texts('stats --view=modules murha-me', context)).toEqual([])

    expect(vi.mocked(context.openStats).mock.calls).toEqual([
      ['murha-me', undefined],
      ['murha-me', 'lanes'],
      ['murha-me', 'modules'],
    ])
  })

  it('says what is wrong instead of opening', () => {
    const context = makeContext()

    expect(texts('stats', context)).toEqual([
      'stats: missing project, e.g. stats murha-me',
    ])
    expect(texts('stats nope', context)).toEqual([
      'stats: nope: no such file, see ls',
    ])
    expect(texts('stats murha-me --view pie', context)).toEqual([
      'stats: --view: no such view, try clock, timeline, modules, lanes',
    ])
    expect(texts('stats murha-me --view', context)).toEqual([
      'stats: --view: no such view, try clock, timeline, modules, lanes',
    ])
    expect(context.openStats).not.toHaveBeenCalled()
  })

  it('completes the projects with statistics, then the views', () => {
    expect(complete('stats mu')).toEqual({
      value: 'stats murha-me ',
      options: [],
    })
    // every project with a stats.json is a choice
    expect(complete('stats m').options).toEqual(['murha-me', 'minibank'])
    expect(complete('stats murha-me --view t')).toEqual({
      value: 'stats murha-me --view timeline ',
      options: [],
    })
  })

  it('is in help', () => {
    expect(texts('help | grep stats')).toEqual([
      expect.stringMatching(
        /^ {2}stats <project> \[--view <name>\] +draw the git history of a project$/,
      ),
    ])
  })
})

describe('now, contact and cv', () => {
  it('prints now.json with now and with cat', () => {
    const lines = texts('now')

    expect(lines).toHaveLength(4)
    expect(lines[0]).toMatch(/^studying {3,}\S/)
    expect(lines[3]).toMatch(/^looking for {3}\S/)
    expect(texts('cat now.json')).toEqual(lines)
    expect(texts('cat now')).toEqual(lines)
  })

  it('keeps only the line asked for through a pipe', () => {
    expect(texts('now | grep looking')).toEqual([texts('now')[3]])
  })

  it('prints the address and every link of contact', () => {
    const lines = texts('contact')

    expect(lines[0]).toMatch(/^gmail\s+murha\.rrr@gmail\.com$/)
    expect(lines.join('\n')).toContain('https://github.com/mvrhaa')
    expect(texts('contact | grep github')).toEqual([
      expect.stringMatching(/^github\s+https:\/\/github\.com\/mvrhaa$/),
    ])
  })

  it('opens the cv window with cv', () => {
    const context = makeContext()

    expect(texts('cv', context)).toEqual([
      'opening cv.pdf · C opens it from anywhere on the desktop',
    ])
    expect(context.openApp).toHaveBeenCalledWith('cv.pdf')
  })

  it('lists experience/ with ls and opens it with open', () => {
    const context = makeContext()

    expect(texts('ls experience/')[0]).toMatch(/·/)
    texts('open experience/', context)
    expect(context.openApp).toHaveBeenCalledWith('experience')
    expect(texts('cat experience')).toEqual([
      "cat: experience/: is a directory, try 'open'",
    ])
  })

  it('does not print a pdf', () => {
    expect(texts('cat cv.pdf')).toEqual([
      "cat: cv.pdf: is not a text file, try 'open'",
    ])
  })
})
