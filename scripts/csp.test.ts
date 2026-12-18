import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { DEMO_CSP_DIRECTIVES, cspContent, cspPlugin } from './csp'

/** The policy an nginx snippet in deploy/nginx/snippets/ sends. */
async function nginxPolicy(snippet: string) {
  const conf = await readFile(`deploy/nginx/snippets/${snippet}`, 'utf8')
  return /add_header Content-Security-Policy "([^"]+)" always;/.exec(conf)?.[1]
}

describe('the content security policy', () => {
  it('allows only the site itself and blocks inline code', () => {
    const policy = cspContent()

    expect(policy).toContain("script-src 'self';")
    expect(policy).toContain("object-src 'none'")
    expect(policy).not.toContain('unsafe-inline')
    expect(policy).not.toContain('unsafe-eval')
    expect(policy).not.toMatch(/https?:/)
  })

  it('goes right after the charset, in the build only', () => {
    const plugin = cspPlugin()
    const transform = plugin.transformIndexHtml as {
      handler: (html: string) => string
    }
    const html = transform.handler(
      '<head>\n    <meta charset="UTF-8" />\n    <title>t</title>',
    )

    expect(plugin.apply).toBe('build')
    expect(html).toMatch(
      /<meta charset="UTF-8" \/>\n {4}<meta http-equiv="Content-Security-Policy"/,
    )
    expect(html).toContain('name="referrer"')
  })
})

describe('the policy in the image', () => {
  it('is the same as in the pages, and may not be framed', async () => {
    expect(await nginxPolicy('security-headers.conf')).toBe(
      `${cspContent()}; frame-ancestors 'none'`,
    )
  })

  it('is the demo policy for /demos/, framed by this site only', async () => {
    expect(await nginxPolicy('security-headers-demo.conf')).toBe(
      `${cspContent(DEMO_CSP_DIRECTIVES)}; frame-ancestors 'self'`,
    )
  })
})
