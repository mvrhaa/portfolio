import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'
import type { Plugin } from 'vite'

const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.cast': 'application/x-asciicast; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
}

/**
 * The file a /demos/ address points at inside root, or undefined when the
 * address is not under /demos/ or tries to climb out of it. A folder means
 * its index.html.
 */
export function demoFilePath(root: string, url: string): string | undefined {
  let pathname: string
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname)
  } catch {
    return undefined
  }
  if (!pathname.startsWith('/demos/')) return undefined

  const demos = resolve(root, 'demos')
  const file = resolve(join(demos, normalize(pathname.slice('/demos/'.length))))
  if (!file.startsWith(demos + sep)) return undefined
  return pathname.endsWith('/') ? join(file, 'index.html') : file
}

/** The media type a demo file is sent with. */
export function demoContentType(file: string): string {
  return contentTypes[extname(file).toLowerCase()] ?? 'application/octet-stream'
}

function serveDemos(root: () => string) {
  return async (
    request: IncomingMessage,
    response: ServerResponse,
    next: () => void,
  ) => {
    const file = demoFilePath(root(), request.url ?? '/')
    if (!file) return next()

    // a demo runs in a sandboxed iframe, an origin of its own ("null"), so
    // its scripts and fixtures are cross-origin requests, as on the server
    response.setHeader('Access-Control-Allow-Origin', '*')
    response.setHeader('Cache-Control', 'no-cache')

    const found = await stat(file).catch(() => undefined)
    if (!found?.isFile()) {
      // not the app's index.html, as for any other unknown address: the
      // demo window has to see that the demo is not there
      response.statusCode = 404
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.end('not found')
      return
    }

    response.setHeader('Content-Type', demoContentType(file))
    response.setHeader('Content-Length', found.size)
    if (request.method === 'HEAD') {
      response.end()
      return
    }
    createReadStream(file).pipe(response)
  }
}

/**
 * Serves /demos/ in npm run dev and npm run preview the way nginx does in
 * production: the files as they are, open to the demo's own origin, and a
 * plain 404 for anything missing.
 */
export function demosServer(): Plugin {
  let publicDir = ''
  let outDir = ''

  return {
    name: 'demos-server',
    configResolved(config) {
      publicDir = config.publicDir
      outDir = resolve(config.root, config.build.outDir)
    },
    configureServer(server) {
      server.middlewares.use(serveDemos(() => publicDir))
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveDemos(() => outDir))
    },
  }
}
