import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { fillPage, pageFile, type Page } from './prerender'

const template = `<!doctype html>
<html lang="en">
  <head>
    <title>old</title>
    <meta
      name="description"
      content="old"
    />
    <link rel="canonical" href="https://murha.me/" />
    <meta property="og:title" content="old" />
    <meta
      property="og:description"
      content="old"
    />
    <meta property="og:url" content="https://murha.me/" />
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`

const page: Page = {
  path: '/p/project-2',
  title: 'Project 2 — Ruslan Murha · murha.me',
  description: 'Tools & "quotes" <b>',
  url: 'https://murha.me/p/project-2',
  body: '<noscript><p>$& stays</p></noscript>',
}

describe('fillPage', () => {
  it('writes the title, description, address and body of a page', () => {
    const html = fillPage(template, page)

    expect(html).toContain('<title>Project 2 — Ruslan Murha · murha.me</title>')
    expect(html).toContain(
      '<meta name="description" content="Tools &amp; &quot;quotes&quot; &lt;b&gt;" />',
    )
    expect(html).toContain(
      '<link rel="canonical" href="https://murha.me/p/project-2" />',
    )
    expect(html).toContain(
      '<meta property="og:url" content="https://murha.me/p/project-2" />',
    )
    expect(html).toContain(
      '<div id="root"><noscript><p>$& stays</p></noscript></div>',
    )
    expect(html).not.toContain('old')
  })

  it('fails loudly when index.html lost a tag it fills in', () => {
    expect(() =>
      fillPage(template.replace(/<title>old<\/title>/, ''), page),
    ).toThrow(/title/)
  })
})

describe('pageFile', () => {
  it('puts every address in a folder of its own', () => {
    expect(pageFile('dist', '/')).toBe(join('dist', 'index.html'))
    expect(pageFile('dist', '/list')).toBe(join('dist', 'list', 'index.html'))
    expect(pageFile('dist', '/p/project-2')).toBe(
      join('dist', 'p', 'project-2', 'index.html'),
    )
  })
})
