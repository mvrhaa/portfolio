import { access, readdir, readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import {
  projectSchema,
  statsSchema,
  textSchemas,
  type Project,
} from '../src/content/schema'

/** Where the files of demos are, to check that every demo has its own. */
export type DemoDirectories = {
  /** public/demos: a folder per project */
  demos: string
  /** src/demos/components: the component demos */
  components: string
}

export async function validateContent(
  projectsDirectory: string,
  demoDirectories?: DemoDirectories,
) {
  const entries = await readdir(projectsDirectory, { withFileTypes: true })
  const projectDirectories = entries
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name))
  const slugs = new Set<string>()
  const errors: string[] = []

  for (const directory of projectDirectories) {
    const projectPath = resolve(
      projectsDirectory,
      directory.name,
      'project.json',
    )
    let source: string

    try {
      source = await readFile(projectPath, 'utf8')
    } catch (error) {
      errors.push(
        `${directory.name}/project.json: ${error instanceof Error ? error.message : String(error)}`,
      )
      continue
    }

    let record: unknown
    try {
      record = JSON.parse(source)
    } catch (error) {
      errors.push(
        `${directory.name}/project.json: invalid JSON: ${error instanceof Error ? error.message : String(error)}`,
      )
      continue
    }

    const result = projectSchema.safeParse(record)
    if (!result.success) {
      const details = result.error.issues
        .map(
          (issue) => `${issue.path.join('.') || 'project'}: ${issue.message}`,
        )
        .join('; ')
      errors.push(`${directory.name}/project.json: ${details}`)
      continue
    }

    if (result.data.slug !== directory.name) {
      errors.push(
        `${directory.name}/project.json: slug "${result.data.slug}" must match its directory name`,
      )
    }

    const projectDirectory = resolve(projectsDirectory, directory.name)
    const coverPath = resolve(projectDirectory, result.data.cover)
    const coverInFolder = coverPath.startsWith(projectDirectory + sep)
    if (!coverInFolder || !(await fileExists(coverPath))) {
      errors.push(
        `${directory.name}/project.json: cover "${result.data.cover}" is not a file in ${directory.name}/`,
      )
    }

    const statsError = await validateStats(
      resolve(projectDirectory, 'stats.json'),
    )
    if (statsError) errors.push(`${directory.name}/stats.json: ${statsError}`)

    if (demoDirectories) {
      for (const missing of await missingDemoFiles(
        result.data,
        projectDirectory,
        demoDirectories,
      )) {
        errors.push(`${directory.name}/project.json: demo ${missing}`)
      }
    }

    if (slugs.has(result.data.slug)) {
      errors.push(
        `${directory.name}/project.json: duplicate slug "${result.data.slug}"`,
      )
    }
    slugs.add(result.data.slug)
  }

  if (errors.length > 0) {
    throw new Error(`Content validation failed:\n- ${errors.join('\n- ')}`)
  }

  return projectDirectories.length
}

/** stats.json is optional; when it is there it must match the schema. */
async function validateStats(path: string): Promise<string | undefined> {
  if (!(await fileExists(path))) return undefined

  let record: unknown
  try {
    record = JSON.parse(await readFile(path, 'utf8'))
  } catch (error) {
    return `invalid JSON: ${error instanceof Error ? error.message : String(error)}`
  }

  const result = statsSchema.safeParse(record)
  if (result.success) return undefined
  return result.error.issues
    .map((issue) => `${issue.path.join('.') || 'stats'}: ${issue.message}`)
    .join('; ')
}

/**
 * The files a demo needs that are not there: its build, video or recording
 * in public/demos/<slug>/, its pictures in gallery/, or its component.
 */
async function missingDemoFiles(
  project: Project,
  projectDirectory: string,
  directories: DemoDirectories,
): Promise<string[]> {
  const { demo, slug } = project
  const wanted: [string, string][] = []
  const inDemos = (file: string): [string, string] => [
    `public/demos/${slug}/${file}`,
    resolve(directories.demos, slug, file),
  ]

  if (demo.type === 'iframe' || demo.type === 'terminal') {
    wanted.push(inDemos(demo.src))
  } else if (demo.type === 'video') {
    wanted.push(inDemos(demo.src))
    if (demo.poster) wanted.push(inDemos(demo.poster))
  } else if (demo.type === 'gallery') {
    for (const image of demo.images) {
      const file = typeof image === 'string' ? image : image.file
      wanted.push([
        `gallery/${file}`,
        resolve(projectDirectory, 'gallery', file),
      ])
    }
  } else if (demo.type === 'component') {
    wanted.push([
      `src/demos/components/${demo.entry}.tsx`,
      resolve(directories.components, `${demo.entry}.tsx`),
    ])
  }

  const missing: string[] = []
  for (const [name, path] of wanted) {
    if (!(await fileExists(path))) missing.push(`${name} is missing`)
  }
  return missing
}

async function fileExists(path: string) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

// what templates and examples say until someone writes the real thing
const PLACEHOLDER =
  /\b20XX\b|\b(?:Role|Company|Project) \d+\b|What you did there|Lorem ipsum/i

/** The first text in a parsed JSON file that is still a placeholder. */
export function findPlaceholder(value: unknown): string | undefined {
  if (typeof value === 'string') {
    return PLACEHOLDER.test(value) ? value : undefined
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findPlaceholder(item)
      if (found) return found
    }
  } else if (value && typeof value === 'object') {
    return findPlaceholder(Object.values(value))
  }
  return undefined
}

/** Checks about.json, now.json and experience.json next to projects/. */
export async function validateTexts(contentDirectory: string) {
  const errors: string[] = []

  for (const [file, schema] of Object.entries(textSchemas)) {
    let record: unknown
    try {
      record = JSON.parse(
        await readFile(resolve(contentDirectory, file), 'utf8'),
      )
    } catch (error) {
      errors.push(
        `${file}: ${error instanceof Error ? error.message : String(error)}`,
      )
      continue
    }

    const placeholder = findPlaceholder(record)
    if (placeholder) {
      errors.push(`${file}: still a placeholder: "${placeholder}"`)
    }

    const result = schema.safeParse(record)
    if (!result.success) {
      const details = result.error.issues
        .map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`)
        .join('; ')
      errors.push(`${file}: ${details}`)
    }
  }

  if (errors.length > 0) {
    throw new Error(`Content validation failed:\n- ${errors.join('\n- ')}`)
  }

  return Object.keys(textSchemas).length
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve('scripts/validate-content.ts')
) {
  try {
    const count = await validateContent(resolve('content/projects'), {
      demos: resolve('public/demos'),
      components: resolve('src/demos/components'),
    })
    const texts = await validateTexts(resolve('content'))
    console.log(
      `Validated ${count} project${count === 1 ? '' : 's'} and ${texts} text files.`,
    )
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
