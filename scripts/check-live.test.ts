import { describe, expect, it } from 'vitest'
import {
  caaCheck,
  certificateCheck,
  policyCheck,
  redirectCheck,
  securityTxtCheck,
} from './check-live'

const now = new Date('2026-12-18T12:00:00Z')

describe('checks of the live site', () => {
  it('wants two weeks left on the certificate', () => {
    expect(certificateCheck(new Date('2027-02-01T00:00:00Z'), now).ok).toBe(
      true,
    )
    const ending = certificateCheck(new Date('2026-12-25T00:00:00Z'), now)
    expect(ending).toMatchObject({ ok: false, detail: /^6 days left/ })
  })

  it('wants a redirect to exactly the address expected', () => {
    expect(
      redirectCheck('www', 301, 'https://murha.me/', 'https://murha.me/').ok,
    ).toBe(true)
    expect(redirectCheck('www', 200, null, 'https://murha.me/').ok).toBe(false)
    expect(
      redirectCheck('www', 301, 'https://evil.example/', 'https://murha.me/')
        .ok,
    ).toBe(false)
  })

  it('wants the strict policy in the page', () => {
    const page = (policy: string) =>
      `<meta http-equiv="Content-Security-Policy" content="${policy}" />`

    expect(policyCheck(page("default-src 'self'; script-src 'self'")).ok).toBe(
      true,
    )
    expect(policyCheck(page("script-src 'self' 'unsafe-inline'")).ok).toBe(
      false,
    )
    expect(policyCheck('<html></html>')).toMatchObject({
      ok: false,
      detail: 'no policy in the page',
    })
  })

  it('wants a contact and an expiry still ahead in security.txt', () => {
    const text = (expires: string) =>
      `Contact: mailto:a@b.c\nExpires: ${expires}\n`

    expect(securityTxtCheck(text('2027-12-18T00:00:00.000Z'), now).ok).toBe(
      true,
    )
    expect(securityTxtCheck(text('2026-01-01T00:00:00.000Z'), now).ok).toBe(
      false,
    )
    expect(securityTxtCheck('Expires: 2027-01-01T00:00:00Z', now).ok).toBe(
      false,
    )
  })

  it("wants Let's Encrypt and nobody else in CAA", () => {
    expect(caaCheck([{ issue: 'letsencrypt.org' }]).ok).toBe(true)
    expect(caaCheck([]).ok).toBe(false)
    expect(
      caaCheck([{ issue: 'letsencrypt.org' }, { issue: 'other.ca' }]).ok,
    ).toBe(false)
  })
})
