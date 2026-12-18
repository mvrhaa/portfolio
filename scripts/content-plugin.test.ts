import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { contentModule } from './content-plugin'

let content: string

describe('contentModule', () => {
  beforeEach(async () => {
    content = await mkdtemp(join(tmpdir(), 'portfolio-content-'))
    await cp(resolve('content'), content, { recursive: true })
  })
  afterEach(() => rm(content, { recursive: true, force: true }))

  it('turns content/ into plain data, defaults filled in', () => {
    const module = contentModule(content)

    expect(module).toMatch(/^export const projects = \[/)
    expect(module).toMatch(/^export const about = \{/m)
    expect(module).toMatch(/^export const now = \{/m)
    expect(module).toMatch(/^export const experience = \[/m)
    expect(module).not.toContain('zod')
  })

  it('names the file that does not fit its schema', async () => {
    await writeFile(join(content, 'now.json'), '{"studying": ""}')

    expect(() => contentModule(content)).toThrow(/now\.json: studying/)
  })

  it('names a file that is not JSON', async () => {
    await writeFile(join(content, 'about.json'), '{ nope')

    expect(() => contentModule(content)).toThrow(/about\.json/)
  })
})
