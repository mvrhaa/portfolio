import { execFile } from 'node:child_process'
import { access, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { promisify } from 'node:util'

/** One file of a commit: how many of its lines were added and removed. */
export type FileChange = { path: string; added: number; removed: number }

export type LogCommit = { date: string; changes: FileChange[] }

/** [folder, type, lines added, lines removed], by index into the lists */
export type StatsChange = [number, number, number, number]

/** [minutes after from, the changes of the commit] */
export type StatsCommit = [number, StatsChange[]]

/**
 * content/projects/<slug>/stats.json: the history of a repository as times
 * and numbers only. No messages, authors or emails, so a private
 * repository can be shown too.
 */
export type Stats = {
  /** the first commit, with its time zone offset */
  from: string
  folders: string[]
  types: string[]
  commits: StatsCommit[]
}

export const ROOT_FOLDER = 'root'
export const MISC_FOLDER = 'misc'
export const OTHER_TYPE = 'other'

/** folders with less than this share of the lines go to misc */
const MIN_FOLDER_SHARE = 0.01
/** the most-changed file types get a lane each, the rest are other */
const MAX_TYPES = 5

const COMMIT_MARK = '@@commit '

/**
 * Reads `git log --numstat --format='@@commit %aI'`: a mark line with the
 * author date, then a line per file, tab-separated: added, removed, path.
 * Binary files have - for both numbers and are left out.
 */
export function parseLog(log: string): LogCommit[] {
  const commits: LogCommit[] = []

  for (const line of log.split('\n')) {
    if (line.startsWith(COMMIT_MARK)) {
      commits.push({ date: line.slice(COMMIT_MARK.length).trim(), changes: [] })
      continue
    }

    const match = /^(\d+|-)\t(\d+|-)\t(.+)$/.exec(line)
    const commit = commits.at(-1)
    if (!match || !commit || match[1] === '-' || match[2] === '-') continue

    commit.changes.push({
      path: renamedPath(unquote(match[3])),
      added: Number(match[1]),
      removed: Number(match[2]),
    })
  }

  return commits
}

/** git quotes a path with unusual characters: "a\"b.ts" */
function unquote(path: string): string {
  if (!path.startsWith('"') || !path.endsWith('"')) return path
  return path.slice(1, -1).replace(/\\(.)/g, '$1')
}

/**
 * Where a renamed file ended up: src/{old => new}/a.ts is src/new/a.ts,
 * old.ts => new.ts is new.ts.
 */
export function renamedPath(path: string): string {
  const braces = /\{([^{}]*) => ([^{}]*)\}/.exec(path)
  if (braces) {
    return (
      path.slice(0, braces.index) +
      braces[2] +
      path.slice(braces.index + braces[0].length)
    ).replace(/\/{2,}/g, '/')
  }

  const arrow = path.indexOf(' => ')
  return arrow >= 0 ? path.slice(arrow + 4) : path
}

const LOCK_FILE =
  /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|[^/]+\.lock|go\.sum)$/
const BUILD_FOLDER =
  /(^|\/)(node_modules|dist|build|out|coverage|target|\.next|playwright-report|test-results)\//
const GENERATED =
  /\.(min\.(js|css)|map|snap)$|^content\/projects\/[^/]+\/stats\.json$/

/**
 * Whether a file's lines are someone's work: lock files, build output and
 * generated files, this script's own stats.json among them, are noise.
 */
export function countsAsWork(path: string): boolean {
  return (
    !LOCK_FILE.test(path) && !BUILD_FOLDER.test(path) && !GENERATED.test(path)
  )
}

/** folders that only hold the real ones: src/main/java/… */
const WRAPPERS = new Set(['src', 'lib', 'main', 'java', 'kotlin'])
/** the first parts of a Java package: com/example/… */
const PACKAGE_ROOTS = new Set(['com', 'org', 'net', 'io', 'me', 'dev'])

/**
 * The part of the project a file belongs to: its top folder, or the one
 * inside src/ (src/boot/a.ts is boot/). Files at the top are root.
 */
export function folderOf(path: string): string {
  const folders = path.split('/').slice(0, -1)
  if (folders.length === 0) return ROOT_FOLDER

  while (folders.length > 1 && WRAPPERS.has(folders[0])) folders.shift()
  if (folders.length > 2 && PACKAGE_ROOTS.has(folders[0])) folders.splice(0, 2)
  return `${folders[0]}/`
}

/** The extension of a file, or other when it has none: README, .gitignore */
export function typeOf(path: string): string {
  const name = path.slice(path.lastIndexOf('/') + 1)
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : OTHER_TYPE
}

/** Names by the lines they hold, most first, with the catch-all last. */
function ranked(lines: Map<string, number>, last: string): string[] {
  return [...lines.entries()]
    .sort(([a, x], [b, y]) => (a === last ? 1 : b === last ? -1 : y - x))
    .map(([name]) => name)
}

function addLines(lines: Map<string, number>, name: string, count: number) {
  lines.set(name, (lines.get(name) ?? 0) + count)
}

/**
 * Turns the commits into stats.json: noise left out, every file put into
 * a folder and a type, and the commits counted in minutes from the first.
 */
export function buildStats(log: LogCommit[]): Stats {
  const commits = log
    .map((commit) => ({
      time: Date.parse(commit.date),
      date: commit.date,
      changes: commit.changes.filter(
        (change) =>
          countsAsWork(change.path) && change.added + change.removed > 0,
      ),
    }))
    .filter((commit) => commit.changes.length > 0)
    .sort((a, b) => a.time - b.time)

  if (commits.length === 0) {
    throw new Error('No commits with changed text files to count.')
  }

  const folderLines = new Map<string, number>()
  const typeLines = new Map<string, number>()
  let total = 0
  for (const { changes } of commits) {
    for (const { path, added, removed } of changes) {
      addLines(folderLines, folderOf(path), added + removed)
      addLines(typeLines, typeOf(path), added + removed)
      total += added + removed
    }
  }

  const folderName = new Map<string, string>()
  const folderTotals = new Map<string, number>()
  for (const [folder, lines] of folderLines) {
    const name = lines / total < MIN_FOLDER_SHARE ? MISC_FOLDER : folder
    folderName.set(folder, name)
    addLines(folderTotals, name, lines)
  }

  const topTypes = ranked(typeLines, OTHER_TYPE)
    .filter((type) => type !== OTHER_TYPE)
    .slice(0, MAX_TYPES)
  const typeName = (type: string) =>
    topTypes.includes(type) ? type : OTHER_TYPE
  const typeTotals = new Map<string, number>()
  for (const [type, lines] of typeLines) {
    addLines(typeTotals, typeName(type), lines)
  }

  const folders = ranked(folderTotals, MISC_FOLDER)
  const types = ranked(typeTotals, OTHER_TYPE)
  const from = commits[0]

  return {
    from: from.date,
    folders,
    types,
    commits: commits.map(({ time, changes }) => {
      const grouped = new Map<string, StatsChange>()
      for (const { path, added, removed } of changes) {
        const folder = folders.indexOf(folderName.get(folderOf(path))!)
        const type = types.indexOf(typeName(typeOf(path)))
        const key = `${folder}:${type}`
        const change = grouped.get(key) ?? [folder, type, 0, 0]
        change[2] += added
        change[3] += removed
        grouped.set(key, change)
      }
      return [
        Math.round((time - from.time) / 60_000),
        [...grouped.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
      ]
    }),
  }
}

/** stats.json with one commit per line, so a new commit is a one-line diff */
export function formatStats(stats: Stats): string {
  const commits = stats.commits.map((commit) => `    ${JSON.stringify(commit)}`)
  return [
    '{',
    `  "from": ${JSON.stringify(stats.from)},`,
    `  "folders": ${JSON.stringify(stats.folders)},`,
    `  "types": ${JSON.stringify(stats.types)},`,
    '  "commits": [',
    commits.join(',\n'),
    '  ]',
    '}',
    '',
  ].join('\n')
}

const run = promisify(execFile)

/** The history of the repository at repo, oldest commit first. */
export async function readLog(repo: string): Promise<LogCommit[]> {
  const { stdout } = await run(
    'git',
    [
      '-C',
      repo,
      '-c',
      'core.quotepath=off',
      'log',
      '--no-merges',
      '--numstat',
      `--format=${COMMIT_MARK}%aI`,
    ],
    { maxBuffer: 256 * 1024 * 1024 },
  )
  return parseLog(stdout)
}

export async function writeStats(
  slug: string,
  repo: string,
  projectsDirectory: string,
) {
  const projectDirectory = resolve(projectsDirectory, slug)
  try {
    await access(resolve(projectDirectory, 'project.json'))
  } catch {
    throw new Error(
      `No project ${slug} in content/projects: run npm run new:project -- ${slug} first.`,
    )
  }

  const stats = buildStats(await readLog(repo))
  const path = resolve(projectDirectory, 'stats.json')
  await writeFile(path, formatStats(stats))
  return { path, stats }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve('scripts/git-stats.ts')
) {
  const [slug, repo] = process.argv.slice(2)
  if (!slug || !repo) {
    console.error('Usage: npm run stats -- <slug> <path/to/repo>')
    process.exitCode = 1
  } else {
    try {
      const { path, stats } = await writeStats(
        slug,
        repo,
        resolve('content/projects'),
      )
      const lines = stats.commits
        .flatMap(([, changes]) => changes)
        .reduce((sum, change) => sum + change[2] + change[3], 0)
      console.log(
        `Wrote ${path}: ${stats.commits.length} commits, ${lines} lines.`,
      )
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
    }
  }
}
