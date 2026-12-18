import { describe, expect, it } from 'vitest'
import { cspContent, cspPlugin } from './csp'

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
