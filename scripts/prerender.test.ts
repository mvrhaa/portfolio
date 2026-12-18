import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  fillPage,
  pageFile,
  robots,
  securityTxt,
  sitemap,
  type Page,
} from './prerender'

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

describe('sitemap and robots', () => {
  it('lists the address of every page', () => {
    const xml = sitemap([
      { ...page, url: 'https://murha.me/' },
      { ...page, url: 'https://murha.me/p/a&b' },
    ])

    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/)
    expect(xml).toContain('<url><loc>https://murha.me/</loc></url>')
    expect(xml).toContain('<url><loc>https://murha.me/p/a&amp;b</loc></url>')
  })

  it('lets everything be read and points at the sitemap', () => {
    expect(robots('https://murha.me')).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://murha.me/sitemap.xml\n',
    )
  })
})

describe('security.txt', () => {
  it('says where to write, in the format of RFC 9116, for a year', () => {
    const text = securityTxt(
      'https://murha.me',
      'me@example.com',
      new Date('2026-12-18T19:00:00Z'),
    )

    expect(text).toBe(
      [
        'Contact: mailto:me@example.com',
        'Expires: 2027-12-18T00:00:00.000Z',
        'Preferred-Languages: en, pl, ru',
        'Canonical: https://murha.me/.well-known/security.txt',
        '',
      ].join('\n'),
    )
  })
})
