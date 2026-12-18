import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { createProject } from './new-project'
import {
  findPlaceholder,
  validateContent,
  validateTexts,
} from './validate-content'

const tempDirectories: string[] = []

async function createProjectDirectory(
  name: string,
  project: unknown,
  { cover = true } = {},
) {
  const root = await mkdtemp(join(tmpdir(), 'portfolio-content-'))
  tempDirectories.push(root)
  const directory = join(root, name)
  await mkdir(directory)
  await writeFile(join(directory, 'project.json'), JSON.stringify(project))
  if (cover) await writeFile(join(directory, 'cover.webp'), '')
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

  it('rejects a project without its cover file', async () => {
    const root = await createProjectDirectory('project-one', validProject, {
      cover: false,
    })

    await expect(validateContent(root)).rejects.toThrow(
      'project-one/project.json: cover "cover.webp" is not a file in project-one/',
    )
  })

  it('rejects a cover taken from outside the project folder', async () => {
    const root = await createProjectDirectory('project-one', {
      ...validProject,
      cover: '../cover.webp',
    })
    await writeFile(join(root, 'cover.webp'), '')

    await expect(validateContent(root)).rejects.toThrow('is not a file in')
  })

  it('rejects an unknown demo type', async () => {
    const root = await createProjectDirectory('project-one', {
      ...validProject,
      demo: { type: 'flash' },
    })

    await expect(validateContent(root)).rejects.toThrow(
      'project-one/project.json: demo.type',
    )
  })

  it('accepts a valid stats.json next to the project', async () => {
    const root = await createProjectDirectory('project-one', validProject)
    await writeFile(
      join(root, 'project-one', 'stats.json'),
      JSON.stringify({
        from: '2026-12-06T12:59:56+01:00',
        folders: ['boot/'],
        types: ['ts'],
        commits: [[0, [[0, 0, 3, 1]]]],
      }),
    )

    await expect(validateContent(root)).resolves.toBe(1)
  })

  it('rejects a broken stats.json with the file path in the error', async () => {
    const root = await createProjectDirectory('project-one', validProject)
    await writeFile(
      join(root, 'project-one', 'stats.json'),
      JSON.stringify({
        from: 'yesterday',
        folders: [],
        types: [],
        commits: [],
      }),
    )

    await expect(validateContent(root)).rejects.toThrow(
      /project-one\/stats\.json: from:/,
    )
  })

  it('accepts a project made by new:project as it is', async () => {
    const root = await mkdtemp(join(tmpdir(), 'portfolio-content-'))
    tempDirectories.push(root)
    await createProject('fresh-project', root)

    await expect(validateContent(root)).resolves.toBe(1)
  })
})

describe('validateTexts', () => {
  const texts = {
    'about.json': {
      name: 'Name Surname',
      role: 'Role',
      bio: ['Bio.'],
      speaks: 'English',
    },
    'now.json': {
      studying: 'Education',
      workingOn: 'Project',
      learning: ['Skill'],
      lookingFor: 'Role',
    },
    'experience.json': [
      { period: '2025', title: 'Engineer', place: 'Acme', kind: 'work' },
    ],
  }

  async function createContentDirectory(files: Record<string, unknown>) {
    const root = await mkdtemp(join(tmpdir(), 'portfolio-texts-'))
    tempDirectories.push(root)
    await Promise.all(
      Object.entries(files).map(([file, data]) =>
        writeFile(join(root, file), JSON.stringify(data)),
      ),
    )
    return root
  }

  afterEach(async () => {
    await Promise.all(
      tempDirectories
        .splice(0)
        .map((directory) => rm(directory, { recursive: true, force: true })),
    )
  })

  it('accepts valid about, now and experience files', async () => {
    const root = await createContentDirectory(texts)

    await expect(validateTexts(root)).resolves.toBe(3)
  })

  it('rejects a placeholder left in a text', async () => {
    const root = await createContentDirectory({
      ...texts,
      'experience.json': [
        { period: '20XX — now', title: 'Role 1', place: 'Acme', kind: 'work' },
      ],
    })

    await expect(validateTexts(root)).rejects.toThrow(
      'experience.json: still a placeholder: "20XX — now"',
    )
  })

  it('names the broken file and field', async () => {
    const root = await createContentDirectory({
      ...texts,
      'now.json': { ...texts['now.json'], learning: [] },
    })

    await expect(validateTexts(root)).rejects.toThrow('now.json: learning')
  })

  it('rejects a missing file', async () => {
    const files: Record<string, unknown> = { ...texts }
    delete files['experience.json']
    const root = await createContentDirectory(files)

    await expect(validateTexts(root)).rejects.toThrow('experience.json')
  })
})

describe('validateContent with demos', () => {
  let root: string

  afterEach(async () => {
    await Promise.all(
      tempDirectories
        .splice(0)
        .map((directory) => rm(directory, { recursive: true, force: true })),
    )
  })

  async function setup(demo: unknown) {
    root = await createProjectDirectory('project-one', {
      ...validProject,
      demo,
    })
    const directories = {
      demos: join(root, '..', `${root.split('/').at(-1)}-demos`),
      components: join(root, '..', `${root.split('/').at(-1)}-components`),
    }
    tempDirectories.push(directories.demos, directories.components)
    await mkdir(join(directories.demos, 'project-one'), { recursive: true })
    await mkdir(directories.components, { recursive: true })
    return directories
  }

  it('accepts a demo whose files are there', async () => {
    const directories = await setup({
      type: 'video',
      src: 'demo.webm',
      poster: 'poster.webp',
    })
    await writeFile(join(directories.demos, 'project-one', 'demo.webm'), '')
    await writeFile(join(directories.demos, 'project-one', 'poster.webp'), '')

    await expect(validateContent(root, directories)).resolves.toBe(1)
  })

  it('names every file a demo is missing', async () => {
    const directories = await setup({ type: 'iframe', src: 'index.html' })

    await expect(validateContent(root, directories)).rejects.toThrow(
      'project-one/project.json: demo public/demos/project-one/index.html is missing',
    )
  })

  it('looks for gallery pictures next to the project', async () => {
    const directories = await setup({
      type: 'gallery',
      images: ['01.webp', { file: '02.webp', caption: 'two' }],
    })
    await mkdir(join(root, 'project-one', 'gallery'))
    await writeFile(join(root, 'project-one', 'gallery', '01.webp'), '')

    await expect(validateContent(root, directories)).rejects.toThrow(
      /demo gallery\/02\.webp is missing$/,
    )
  })

  it('looks for a component demo in the components folder', async () => {
    const directories = await setup({ type: 'component', entry: 'widget' })

    await expect(validateContent(root, directories)).rejects.toThrow(
      /src\/demos\/components\/widget\.tsx is missing/,
    )
    await writeFile(join(directories.components, 'widget.tsx'), '')
    await expect(validateContent(root, directories)).resolves.toBe(1)
  })
})

describe('findPlaceholder', () => {
  it('finds template text anywhere in a file', () => {
    expect(findPlaceholder({ a: [{ b: 'Company 2' }] })).toBe('Company 2')
    expect(findPlaceholder(['from 20XX'])).toBe('from 20XX')
    expect(findPlaceholder({ role: 'Role', year: 2026 })).toBeUndefined()
  })
})
