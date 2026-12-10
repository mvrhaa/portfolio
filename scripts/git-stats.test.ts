import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterEach, describe, expect, it } from 'vitest'
import {
  buildStats,
  countsAsWork,
  folderOf,
  formatStats,
  parseLog,
  renamedPath,
  typeOf,
  writeStats,
  type LogCommit,
} from './git-stats'

const run = promisify(execFile)

describe('parseLog', () => {
  it('reads every commit with the lines of each file', () => {
    const log = [
      '@@commit 2026-12-06T12:59:56+01:00',
      '',
      '120\t4\tsrc/boot/emblem.ts',
      '36\t0\tREADME.md',
      '@@commit 2026-12-06T13:11:32+01:00',
      '',
      '18\t9\tsrc/wm/Window.tsx',
    ].join('\n')

    expect(parseLog(log)).toEqual([
      {
        date: '2026-12-06T12:59:56+01:00',
        changes: [
          { path: 'src/boot/emblem.ts', added: 120, removed: 4 },
          { path: 'README.md', added: 36, removed: 0 },
        ],
      },
      {
        date: '2026-12-06T13:11:32+01:00',
        changes: [{ path: 'src/wm/Window.tsx', added: 18, removed: 9 }],
      },
    ])
  })

  it('leaves out binary files and follows renames', () => {
    const log = [
      '@@commit 2026-12-06T12:59:56+01:00',
      '-\t-\tpublic/cover.webp',
      '3\t1\tsrc/{apps => desktop}/Icon.tsx',
      '2\t2\t"src/a \\"b\\".ts"',
    ].join('\n')

    expect(parseLog(log)[0].changes).toEqual([
      { path: 'src/desktop/Icon.tsx', added: 3, removed: 1 },
      { path: 'src/a "b".ts', added: 2, removed: 2 },
    ])
  })
})

describe('renamedPath', () => {
  it('takes the new name of a renamed file', () => {
    expect(renamedPath('src/{old => new}/a.ts')).toBe('src/new/a.ts')
    expect(renamedPath('src/{ => boot}/a.ts')).toBe('src/boot/a.ts')
    expect(renamedPath('src/{boot => }/a.ts')).toBe('src/a.ts')
    expect(renamedPath('old.ts => new.ts')).toBe('new.ts')
    expect(renamedPath('src/a.ts')).toBe('src/a.ts')
  })
})

describe('countsAsWork', () => {
  it('counts source files', () => {
    expect(countsAsWork('src/boot/emblem.ts')).toBe(true)
    expect(countsAsWork('content/projects/murha-me/project.json')).toBe(true)
  })

  it('leaves out lock files, builds and generated files', () => {
    for (const path of [
      'package-lock.json',
      'web/yarn.lock',
      'Cargo.lock',
      'dist/index.js',
      'app/build/out.css',
      'node_modules/react/index.js',
      'public/app.min.js',
      'assets/index.js.map',
      'content/projects/murha-me/stats.json',
    ]) {
      expect(countsAsWork(path), path).toBe(false)
    }
  })
})

describe('folderOf', () => {
  it('takes the folder inside src/ and the top folder elsewhere', () => {
    expect(folderOf('src/boot/emblem.ts')).toBe('boot/')
    expect(folderOf('src/main.tsx')).toBe('src/')
    expect(folderOf('scripts/git-stats.ts')).toBe('scripts/')
    expect(folderOf('content/projects/a/project.json')).toBe('content/')
    expect(folderOf('README.md')).toBe('root')
  })

  it('skips the folders a Java project wraps its packages in', () => {
    expect(folderOf('src/main/java/com/minibank/accounts/Account.java')).toBe(
      'accounts/',
    )
  })
})

describe('typeOf', () => {
  it('is the extension, or other without one', () => {
    expect(typeOf('src/App.TSX')).toBe('tsx')
    expect(typeOf('styles/a.module.css')).toBe('css')
    expect(typeOf('README')).toBe('other')
    expect(typeOf('.gitignore')).toBe('other')
  })
})

describe('buildStats', () => {
  const commit = (date: string, ...paths: [string, number, number][]) => ({
    date,
    changes: paths.map(([path, added, removed]) => ({ path, added, removed })),
  })

  it('counts minutes from the first commit and groups by folder and type', () => {
    const stats = buildStats([
      commit(
        '2026-12-06T13:00:00+01:00',
        ['src/boot/a.ts', 60, 0],
        ['src/boot/b.ts', 40, 10],
      ),
      commit('2026-12-06T12:00:00+01:00', ['src/wm/Window.tsx', 50, 0]),
    ])

    expect(stats.from).toBe('2026-12-06T12:00:00+01:00')
    expect(stats.folders).toEqual(['boot/', 'wm/'])
    expect(stats.types).toEqual(['ts', 'tsx'])
    expect(stats.commits).toEqual([
      [0, [[1, 1, 50, 0]]],
      [60, [[0, 0, 100, 10]]],
    ])
  })

  it('drops noise and commits that only had noise', () => {
    const stats = buildStats([
      commit('2026-12-06T12:00:00Z', ['src/a.ts', 5, 0]),
      commit('2026-12-06T13:00:00Z', ['package-lock.json', 900, 0]),
    ])

    expect(stats.commits).toEqual([[0, [[0, 0, 5, 0]]]])
  })

  it('puts small folders into misc and rare types into other', () => {
    const log: LogCommit[] = [
      commit(
        '2026-12-06T12:00:00Z',
        ['src/boot/a.ts', 900, 0],
        ['src/wm/a.tsx', 50, 0],
        ['tiny/a.css', 5, 0],
        ['tiny2/a.json', 4, 0],
        ['docs/a.md', 30, 0],
        ['e2e/a.yml', 8, 0],
        ['e2e/b.sh', 3, 0],
      ),
    ]

    const stats = buildStats(log)
    expect(stats.folders).toEqual(['boot/', 'wm/', 'docs/', 'e2e/', 'misc'])
    expect(stats.types).toEqual(['ts', 'tsx', 'md', 'yml', 'css', 'other'])
  })

  it('needs at least one commit with work in it', () => {
    expect(() => buildStats([])).toThrow(/No commits/)
  })
})

describe('formatStats', () => {
  it('writes JSON that reads back the same, a commit per line', () => {
    const stats = buildStats([
      {
        date: '2026-12-06T12:00:00Z',
        changes: [{ path: 'src/a.ts', added: 5, removed: 1 }],
      },
      {
        date: '2026-12-06T12:30:00Z',
        changes: [{ path: 'src/b.ts', added: 2, removed: 0 }],
      },
    ])
    const text = formatStats(stats)

    expect(JSON.parse(text)).toEqual(stats)
    expect(text).toContain('\n    [30,[[0,0,2,0]]]\n')
  })
})

describe('writeStats', () => {
  const roots: string[] = []

  afterEach(async () => {
    await Promise.all(
      roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
    )
  })

  async function git(repo: string, date: string, ...args: string[]) {
    await run(
      'git',
      ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args],
      {
        cwd: repo,
        env: {
          ...process.env,
          GIT_AUTHOR_DATE: date,
          GIT_COMMITTER_DATE: date,
        },
      },
    )
  }

  it('reads a real repository into the project folder', async () => {
    const root = await mkdtemp(join(tmpdir(), 'portfolio-stats-'))
    roots.push(root)
    const repo = join(root, 'repo')
    const projects = join(root, 'projects')
    await mkdir(join(repo, 'src', 'app'), { recursive: true })
    await mkdir(join(projects, 'demo'), { recursive: true })
    await writeFile(join(projects, 'demo', 'project.json'), '{}')

    await git(root, '2026-12-06T12:00:00+01:00', 'init', '-q', repo)
    await writeFile(join(repo, 'src', 'app', 'main.ts'), 'a\nb\nc\n')
    await git(repo, '2026-12-06T12:00:00+01:00', 'add', '.')
    await git(repo, '2026-12-06T12:00:00+01:00', 'commit', '-qm', 'one')
    await writeFile(join(repo, 'src', 'app', 'main.ts'), 'a\nc\nd\n')
    await git(repo, '2026-12-06T14:30:00+01:00', 'commit', '-qam', 'two')

    const { path } = await writeStats('demo', repo, projects)
    const stats = JSON.parse(await readFile(path, 'utf8'))

    expect(stats).toEqual({
      from: '2026-12-06T12:00:00+01:00',
      folders: ['app/'],
      types: ['ts'],
      commits: [
        [0, [[0, 0, 3, 0]]],
        [150, [[0, 0, 1, 1]]],
      ],
    })
    // nothing in it says who wrote what
    expect(JSON.stringify(stats)).not.toMatch(/one|two|example\.com/)
  })

  it('needs the project folder to exist', async () => {
    const root = await mkdtemp(join(tmpdir(), 'portfolio-stats-'))
    roots.push(root)

    await expect(writeStats('nope', root, root)).rejects.toThrow(
      /new:project -- nope/,
    )
  })
})
