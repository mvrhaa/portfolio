import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

/** One address, as src/prerender.tsx renders it. */
export type Page = {
  path: string
  title: string
  description: string
  url: string
  body: string
}

const escapeText = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeAttribute = (text: string) =>
  escapeText(text).replace(/"/g, '&quot;')

/** Replaces one tag of the head, and fails loudly if it is not there. */
function replaceOnce(html: string, pattern: RegExp, value: string): string {
  if (!pattern.test(html)) {
    throw new Error(`index.html has no ${pattern} to fill in`)
  }
  return html.replace(pattern, value)
}

/**
 * The built index.html with the head and the body of one page: its title,
 * description, address and the HTML of #root.
 */
export function fillPage(template: string, page: Page): string {
  const title = escapeText(page.title)
  const description = escapeAttribute(page.description)
  const url = escapeAttribute(page.url)
  let html = template
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`)
  html = replaceOnce(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${description}" />`,
  )
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${url}" />`,
  )
  html = replaceOnce(
    html,
    /<meta property="og:title" content="[^"]*" \/>/,
    `<meta property="og:title" content="${escapeAttribute(page.title)}" />`,
  )
  html = replaceOnce(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${description}" />`,
  )
  html = replaceOnce(
    html,
    /<meta property="og:url" content="[^"]*" \/>/,
    `<meta property="og:url" content="${url}" />`,
  )
  return replaceOnce(
    html,
    /<div id="root"><\/div>/,
    // a function: $& and the like in the body stay as they are
    () => `<div id="root">${page.body}</div>`,
  )
}

/** Where a page is written: / is index.html, /list is list/index.html. */
export function pageFile(distDirectory: string, path: string): string {
  return join(distDirectory, path, 'index.html')
}

/** sitemap.xml: every page the site has, for search engines. */
export function sitemap(pages: Page[]): string {
  const urls = pages
    .map((page) => `  <url><loc>${escapeText(page.url)}</loc></url>`)
    .join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n')
}

/** robots.txt: everything may be read, and where the sitemap is. */
export function robots(siteUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
}

const YEAR_MS = 365 * 24 * 60 * 60 * 1000

/**
 * /.well-known/security.txt (RFC 9116): where to report a security problem
 * with the site. It must expire within a year; every deploy writes it anew.
 */
export function securityTxt(
  siteUrl: string,
  email: string,
  now = new Date(),
): string {
  const expires = new Date(now.getTime() + YEAR_MS)
  expires.setUTCHours(0, 0, 0, 0)
  return [
    `Contact: mailto:${email}`,
    `Expires: ${expires.toISOString()}`,
    'Preferred-Languages: en, pl, ru',
    `Canonical: ${siteUrl}/.well-known/security.txt`,
    '',
  ].join('\n')
}

/**
 * Writes every page into dist/ from the built index.html, then 404.html,
 * sitemap.xml, robots.txt and, given an address to write to, security.txt.
 */
export async function prerender(
  distDirectory: string,
  pages: Page[],
  notFound?: Page,
  securityContact?: string,
) {
  const template = await readFile(join(distDirectory, 'index.html'), 'utf8')
  for (const page of pages) {
    const file = pageFile(distDirectory, page.path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, fillPage(template, page))
  }
  if (notFound) {
    await writeFile(
      join(distDirectory, '404.html'),
      fillPage(template, notFound),
    )
  }
  const siteUrl = new URL(pages[0].url).origin
  await writeFile(join(distDirectory, 'sitemap.xml'), sitemap(pages))
  await writeFile(join(distDirectory, 'robots.txt'), robots(siteUrl))
  if (securityContact) {
    const wellKnown = join(distDirectory, '.well-known')
    await mkdir(wellKnown, { recursive: true })
    await writeFile(
      join(wellKnown, 'security.txt'),
      securityTxt(siteUrl, securityContact),
    )
  }
  return pages.length
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve('scripts/prerender.ts')
) {
  try {
    // built by vite build --ssr in npm run build, just before this
    const entry = resolve('node_modules/.prerender/prerender.js')
    const { pages, notFoundPage, securityContact } = (await import(
      pathToFileURL(entry).href
    )) as {
      pages: () => Page[]
      notFoundPage: () => Page
      securityContact: () => string
    }
    const count = await prerender(
      resolve('dist'),
      pages(),
      notFoundPage(),
      securityContact(),
    )
    console.log(
      `Prerendered ${count} pages, 404.html, sitemap.xml, robots.txt and security.txt into dist/.`,
    )
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
