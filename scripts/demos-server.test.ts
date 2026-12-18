import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { demoContentType, demoFilePath } from './demos-server'

const root = resolve('/srv/public')
const demos = join(root, 'demos')

describe('demoFilePath', () => {
  it('finds a file of a demo', () => {
    expect(demoFilePath(root, '/demos/project-1/app.js')).toBe(
      join(demos, 'project-1', 'app.js'),
    )
  })

  it('reads a folder as its index.html and ignores the query', () => {
    expect(demoFilePath(root, '/demos/project-1/?v=2')).toBe(
      join(demos, 'project-1', 'index.html'),
    )
  })

  it('decodes the address', () => {
    expect(demoFilePath(root, '/demos/project-1/a%20b.png')).toBe(
      join(demos, 'project-1', 'a b.png'),
    )
  })

  it('leaves every other address to the app', () => {
    expect(demoFilePath(root, '/')).toBeUndefined()
    expect(demoFilePath(root, '/p/project-1')).toBeUndefined()
    expect(demoFilePath(root, '/demosx/a.js')).toBeUndefined()
  })

  it('never leaves the demos folder', () => {
    expect(demoFilePath(root, '/demos/../index.html')).toBeUndefined()
    expect(demoFilePath(root, '/demos/%2e%2e/secret')).toBeUndefined()
    expect(
      demoFilePath(root, '/demos/project-1/%2e%2e/%2e%2e/x'),
    ).toBeUndefined()
    expect(demoFilePath(root, '/demos/%E0%A4%A')).toBeUndefined()
  })
})

describe('demoContentType', () => {
  it('knows the files a demo is made of', () => {
    expect(demoContentType('index.html')).toMatch(/^text\/html/)
    expect(demoContentType('app.JS')).toMatch(/^text\/javascript/)
    expect(demoContentType('demo.webm')).toBe('video/webm')
    expect(demoContentType('demo.cast')).toMatch(/^application\/x-asciicast/)
  })

  it('sends anything else as plain bytes', () => {
    expect(demoContentType('blob.bin')).toBe('application/octet-stream')
  })
})
