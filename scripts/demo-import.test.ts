import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { importDemo } from './demo-import'

let root: string
let options: { projectsDirectory: string; demosDirectory: string }

async function build(index: string, files: Record<string, string> = {}) {
  const dist = join(root, 'dist')
  await mkdir(join(dist, 'assets'), { recursive: true })
  await writeFile(join(dist, 'index.html'), index)
  for (const [name, content] of Object.entries(files)) {
    await writeFile(join(dist, name), content)
  }
  return dist
}

describe('importDemo', () => {
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'portfolio-demo-'))
    options = {
      projectsDirectory: join(root, 'projects'),
      demosDirectory: join(root, 'demos'),
    }
    await mkdir(join(options.projectsDirectory, 'project-1'), {
      recursive: true,
    })
    await writeFile(
      join(options.projectsDirectory, 'project-1', 'project.json'),
      '{}',
    )
  })

  afterEach(async () => {
    await rm(root, { recursive: true, force: true })
  })

  it('copies a build with relative paths into the demo folder', async () => {
    const dist = await build(
      '<script type="module" src="./assets/index.js"></script>',
      { 'assets/index.js': 'console.log(1)' },
    )

    const imported = await importDemo('project-1', dist, options)

    expect(imported).toEqual({
      directory: join(options.demosDirectory, 'project-1'),
      files: 2,
    })
    expect(
      await readFile(join(imported.directory, 'assets', 'index.js'), 'utf8'),
    ).toBe('console.log(1)')
  })

  it('writes the demo policy into every page it copies', async () => {
    const dist = await build(
      '<!doctype html><html><head><title>demo</title></head><body></body></html>',
      { 'about.html': '<p>no head</p>', 'assets/index.js': '' },
    )

    const { directory } = await importDemo('project-1', dist, options)

    const index = await readFile(join(directory, 'index.html'), 'utf8')
    expect(index).toMatch(
      /<head>\n<meta http-equiv="Content-Security-Policy" content="default-src 'self';[^"]*connect-src 'self'/,
    )
    expect(index.indexOf('Content-Security-Policy')).toBeLessThan(
      index.indexOf('<title>'),
    )
    expect(await readFile(join(directory, 'about.html'), 'utf8')).toMatch(
      /^<meta http-equiv="Content-Security-Policy"/,
    )
    expect(await readFile(join(directory, 'assets', 'index.js'), 'utf8')).toBe(
      '',
    )
  })

  it('replaces the demo that was there before', async () => {
    const old = join(options.demosDirectory, 'project-1')
    await mkdir(old, { recursive: true })
    await writeFile(join(old, 'stale.js'), '')

    const imported = await importDemo(
      'project-1',
      await build('<p>new</p>'),
      options,
    )

    expect(imported.files).toBe(1)
  })

  it('refuses a build made for the root of a site', async () => {
    const dist = await build('<script src="/assets/index.js"></script>')

    await expect(importDemo('project-1', dist, options)).rejects.toThrow(
      /--base=\.\//,
    )
  })

  it('lets addresses on other sites through', async () => {
    const dist = await build('<link href="//fonts.example.com/a.css">')

    await expect(importDemo('project-1', dist, options)).resolves.toBeTruthy()
  })

  it('refuses a folder without index.html', async () => {
    const dist = join(root, 'empty')
    await mkdir(dist)

    await expect(importDemo('project-1', dist, options)).rejects.toThrow(
      /no index.html/,
    )
  })

  it('refuses a project that does not exist or an unsafe slug', async () => {
    const dist = await build('<p>demo</p>')

    await expect(importDemo('project-9', dist, options)).rejects.toThrow(
      /new:project/,
    )
    await expect(importDemo('../x', dist, options)).rejects.toThrow(/slug/)
  })
})
