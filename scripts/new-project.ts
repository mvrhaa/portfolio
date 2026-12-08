import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { projectSchema } from '../src/content/schema'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export async function createProject(
  slug: string,
  projectsDirectory: string,
  templateDirectory = resolve('templates/project'),
) {
  if (!slugPattern.test(slug)) {
    throw new Error(
      'Project slug must contain lowercase letters, numbers, and hyphens.',
    )
  }

  const projectDirectory = resolve(projectsDirectory, slug)
  const templatePath = resolve(templateDirectory, 'project.json')
  const template = await readFile(templatePath, 'utf8')
  const project = JSON.parse(
    template
      .replaceAll('__SLUG__', slug)
      .replaceAll('"__YEAR__"', String(new Date().getFullYear())),
  ) as unknown
  const parsed = projectSchema.parse(project)

  await mkdir(projectsDirectory, { recursive: true })
  await mkdir(projectDirectory)
  await cp(templateDirectory, projectDirectory, { recursive: true })

  const projectPath = resolve(projectDirectory, 'project.json')
  await writeFile(projectPath, `${JSON.stringify(parsed, null, 2)}\n`)
  return projectDirectory
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve('scripts/new-project.ts')
) {
  const slug = process.argv[2]
  if (!slug) {
    console.error('Usage: npm run new:project -- <slug>')
    process.exitCode = 1
  } else {
    try {
      const directory = await createProject(slug, resolve('content/projects'))
      console.log(`Created project: ${directory}`)
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
    }
  }
}
