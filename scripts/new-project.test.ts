import { mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { createProject } from './new-project'

const roots: string[] = []

async function createTempRoot() {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-project-'))
  roots.push(root)
  return root
}

describe('createProject', () => {
  afterEach(async () => {
    await Promise.all(
      roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
    )
  })

  it('creates a project from the template with the requested slug', async () => {
    const root = await createTempRoot()
    const directory = await createProject(
      'new-project',
      join(root, 'content', 'projects'),
    )
    const project = JSON.parse(
      await readFile(join(directory, 'project.json'), 'utf8'),
    )

    expect(project.slug).toBe('new-project')
    expect(project.year).toBe(new Date().getFullYear())
    expect(await readFile(join(directory, 'case.md'), 'utf8')).toContain(
      'Project title',
    )
  })

  it('rejects invalid slugs', async () => {
    const root = await createTempRoot()

    await expect(
      createProject('../invalid', join(root, 'projects')),
    ).rejects.toThrow('Project slug')
  })

  it('does not overwrite an existing project', async () => {
    const root = await createTempRoot()
    const projectsDirectory = join(root, 'projects')
    const existing = join(projectsDirectory, 'existing')
    await mkdir(existing, { recursive: true })

    await expect(createProject('existing', projectsDirectory)).rejects.toThrow()
    expect(await readdir(existing)).toEqual([])
  })
})
