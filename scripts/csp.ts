import type { Plugin } from 'vite'

/**
 * The Content Security Policy of the built site. GitHub Pages sends no
 * headers of our own, so it goes into every page as a <meta> tag: the
 * browser enforces it the same way, except frame-ancestors, which works
 * only as a header.
 *
 * Everything comes from murha.me itself: no CDN, no analytics, no inline
 * script or style. Demos run in a sandboxed iframe from /demos/.
 */
export const CSP_DIRECTIVES: Record<string, string> = {
  'default-src': "'self'",
  'script-src': "'self'",
  'style-src': "'self'",
  'img-src': "'self' data:",
  'font-src': "'self'",
  'connect-src': "'self'",
  'media-src': "'self'",
  'frame-src': "'self'",
  'worker-src': "'none'",
  'object-src': "'none'",
  'base-uri': "'self'",
  'form-action': "'none'",
  'upgrade-insecure-requests': '',
}

export function cspContent(directives = CSP_DIRECTIVES): string {
  return Object.entries(directives)
    .map(([name, value]) => (value ? `${name} ${value}` : name))
    .join('; ')
}

export function securityMeta(): string {
  return [
    `<meta http-equiv="Content-Security-Policy" content="${cspContent()}" />`,
    // links out tell the other site where they came from, not the page
    '<meta name="referrer" content="strict-origin-when-cross-origin" />',
  ].join('\n    ')
}

/**
 * Adds the policy to index.html in the build only: the dev server runs
 * inline scripts for hot reload, which the policy would block.
 */
export function cspPlugin(): Plugin {
  return {
    name: 'csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        // first in <head>: it covers everything that comes after it
        return html.replace(
          /<meta charset="UTF-8" \/>/,
          (charset) => `${charset}\n    ${securityMeta()}`,
        )
      },
    },
  }
}
