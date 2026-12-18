import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prerenderedPage } from './preview-pages'

let dist: string

describe('prerenderedPage', () => {
  beforeAll(async () => {
    dist = await mkdtemp(join(tmpdir(), 'portfolio-dist-'))
    await mkdir(join(dist, 'list'))
    await mkdir(join(dist, 'p', 'project-2'), { recursive: true })
    await writeFile(join(dist, 'list', 'index.html'), '')
    await writeFile(join(dist, 'p', 'project-2', 'index.html'), '')
  })
  afterAll(() => rm(dist, { recursive: true, force: true }))

  it('finds the page of an address, with or without the slash', () => {
    expect(prerenderedPage(dist, '/list')).toBe('/list/index.html')
    expect(prerenderedPage(dist, '/list/?x=1')).toBe('/list/index.html')
    expect(prerenderedPage(dist, '/p/project-2')).toBe(
      '/p/project-2/index.html',
    )
  })

  it('leaves the root, files and unknown addresses alone', () => {
    expect(prerenderedPage(dist, '/')).toBeUndefined()
    expect(prerenderedPage(dist, '/assets/index.js')).toBeUndefined()
    expect(prerenderedPage(dist, '/p/nope')).toBeUndefined()
    expect(prerenderedPage(dist, '/../etc')).toBeUndefined()
  })
})
