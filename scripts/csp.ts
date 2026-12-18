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

/**
 * The policy demo:import writes into every page of a demo. A demo is
 * someone's build run in a sandboxed iframe: its own inline scripts and
 * styles may run, but it reaches nothing outside its folder on this site,
 * so it cannot load code from elsewhere or send anything anywhere.
 */
export const DEMO_CSP_DIRECTIVES: Record<string, string> = {
  'default-src': "'self'",
  'script-src': "'self' 'unsafe-inline'",
  'style-src': "'self' 'unsafe-inline'",
  'img-src': "'self' data: blob:",
  'font-src': "'self' data:",
  'media-src': "'self' blob:",
  'connect-src': "'self'",
  'worker-src': "'self' blob:",
  'object-src': "'none'",
  'base-uri': "'self'",
  'form-action': "'none'",
}

export function demoSecurityMeta(): string {
  return `<meta http-equiv="Content-Security-Policy" content="${cspContent(DEMO_CSP_DIRECTIVES)}" />`
}

/**
 * Puts the demo policy first in the <head> of a page, before anything it
 * could cover; a page with no <head> gets it at the very start.
 */
export function withDemoPolicy(html: string): string {
  const meta = demoSecurityMeta()
  const head = /<head(\s[^>]*)?>/i
  if (head.test(html)) return html.replace(head, (tag) => `${tag}\n${meta}`)
  return `${meta}\n${html}`
}
