import { access, readdir, readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { projectSchema, statsSchema, textSchemas } from '../src/content/schema'

export async function validateContent(projectsDirectory: string) {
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

async function fileExists(path: string) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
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
    const count = await validateContent(resolve('content/projects'))
    const texts = await validateTexts(resolve('content'))
    console.log(
      `Validated ${count} project${count === 1 ? '' : 's'} and ${texts} text files.`,
    )
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
