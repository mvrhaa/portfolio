import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { validateContent } from './validate-content'

const tempDirectories: string[] = []

async function createProjectDirectory(name: string, project: unknown) {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-content-'))
  tempDirectories.push(root)
  const directory = join(root, name)
  await mkdir(directory)
  await writeFile(join(directory, 'project.json'), JSON.stringify(project))
  return root
}

const validProject = {
  slug: 'project-one',
  title: 'Project One',
  year: 2026,
  tags: [],
  role: 'Developer',
  stack: ['React'],
  summary: 'Project summary',
  links: {},
  cover: 'cover.webp',
  demo: { type: 'none' },
  status: 'published',
  order: 1,
}

describe('validateContent', () => {
  afterEach(async () => {
    await Promise.all(
      tempDirectories
        .splice(0)
        .map((directory) => rm(directory, { recursive: true, force: true })),
    )
  })

  it('accepts a valid project directory', async () => {
    const root = await createProjectDirectory('project-one', validProject)

    await expect(validateContent(root)).resolves.toBe(1)
  })

  it('rejects invalid project data with the file path in the error', async () => {
    const root = await createProjectDirectory('project-one', {
      ...validProject,
      status: 'unknown',
    })

    await expect(validateContent(root)).rejects.toThrow(
      'project-one/project.json',
    )
  })

  it('rejects a slug that does not match the project folder', async () => {
    const root = await createProjectDirectory('different-folder', validProject)

    await expect(validateContent(root)).rejects.toThrow(
      'must match its directory name',
    )
  })
})
