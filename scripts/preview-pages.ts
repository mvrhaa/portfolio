import { existsSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'
import type { Plugin } from 'vite'

/**
 * The prerendered page of an address in dist/, as nginx finds it with
 * try_files $uri $uri/: /list is list/index.html. Undefined for a file or
 * an address without a page of its own.
 */
export function prerenderedPage(
  distDirectory: string,
  url: string,
): string | undefined {
  const { pathname } = new URL(url, 'http://localhost')
  if (pathname === '/' || extname(pathname)) return undefined
  const root = resolve(distDirectory)
  const page = resolve(join(root, normalize(pathname), 'index.html'))
  if (!page.startsWith(root + sep) || !existsSync(page)) return undefined
  return page.slice(root.length).split(sep).join('/')
}

/** npm run preview serves the prerendered pages, like nginx in production. */
export function previewPages(): Plugin {
  let outDir = ''
  return {
    name: 'preview-pages',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    configurePreviewServer(server) {
      server.middlewares.use(
        (request: IncomingMessage, _response: ServerResponse, next) => {
          const page = prerenderedPage(outDir, request.url ?? '/')
          if (page) request.url = page
          next()
        },
      )
    },
  }
}
