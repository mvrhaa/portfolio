import { promises as dns } from 'node:dns'
import { connect } from 'node:tls'
import { resolve } from 'node:path'

/*
 * Checks the live site from the outside, the way a visitor or a scanner
 * sees it: https and its redirects, the certificate, the policy in every
 * page, security.txt, DNS and every address in the sitemap. Run by
 * .github/workflows/live.yml after a deploy and once a week.
 *
 *   npm run check-live              checks https://murha.me
 *   npm run check-live -- <origin>  checks another one
 */

export type Check = { name: string; ok: boolean; detail: string }

const DAY_MS = 24 * 60 * 60 * 1000
/** a certificate renews 30 days before it ends; 14 left means it did not */
export const CERT_DAYS_WARN = 14

export function certificateCheck(validTo: Date, now = new Date()): Check {
  const days = Math.floor((validTo.getTime() - now.getTime()) / DAY_MS)
  return {
    name: 'certificate',
    ok: days >= CERT_DAYS_WARN,
    detail: `${days} days left, until ${validTo.toISOString().slice(0, 10)}`,
  }
}

export function redirectCheck(
  name: string,
  status: number,
  location: string | null,
  expected: string,
): Check {
  const ok = status >= 300 && status < 400 && location === expected
  return {
    name,
    ok,
    detail: `${status} → ${location ?? 'nowhere'}, expected ${expected}`,
  }
}

export function policyCheck(html: string): Check {
  const meta =
    /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/i.exec(html)
  const policy = meta?.[1] ?? ''
  const ok =
    policy.includes("script-src 'self'") &&
    !policy.includes('unsafe-inline') &&
    !policy.includes('unsafe-eval')
  return {
    name: 'content security policy',
    ok,
    detail: policy ? policy.slice(0, 60) + '…' : 'no policy in the page',
  }
}

export function securityTxtCheck(text: string, now = new Date()): Check {
  const contact = /^Contact: (\S+)$/m.exec(text)?.[1]
  const expires = /^Expires: (\S+)$/m.exec(text)?.[1]
  const date = expires ? new Date(expires) : undefined
  const ok =
    Boolean(contact) && Boolean(date) && date!.getTime() > now.getTime()
  return {
    name: 'security.txt',
    ok,
    detail: `contact ${contact ?? 'missing'}, expires ${expires ?? 'missing'}`,
  }
}

export function caaCheck(records: { issue?: string }[]): Check {
  const issuers = records.flatMap((record) =>
    record.issue === undefined ? [] : [record.issue],
  )
  return {
    name: 'CAA',
    ok:
      issuers.length > 0 &&
      issuers.every((issuer) => issuer === 'letsencrypt.org'),
    detail: issuers.length ? `issue ${issuers.join(', ')}` : 'no CAA record',
  }
}

/** The certificate the server presents, without trusting anything else. */
function certificateEnd(host: string): Promise<Date> {
  return new Promise((done, fail) => {
    const socket = connect({ host, port: 443, servername: host }, () => {
      const certificate = socket.getPeerCertificate()
      socket.end()
      if (!socket.authorized) {
        fail(new Error(`certificate not trusted: ${socket.authorizationError}`))
      } else done(new Date(certificate.valid_to))
    })
    socket.setTimeout(10_000, () => socket.destroy(new Error('timeout')))
    socket.on('error', fail)
  })
}

async function head(url: string) {
  const response = await fetch(url, { redirect: 'manual' })
  return {
    status: response.status,
    location: response.headers.get('location'),
  }
}

/** DNSSEC through Cloudflare's resolver: a DS record and a validated answer. */
async function dnssec(host: string): Promise<Check> {
  const response = await fetch(
    `https://cloudflare-dns.com/dns-query?name=${host}&type=DS`,
    { headers: { accept: 'application/dns-json' } },
  )
  const answer = (await response.json()) as { AD?: boolean; Answer?: unknown[] }
  const signed = Boolean(answer.Answer?.length)
  return {
    name: 'DNSSEC',
    ok: signed && answer.AD === true,
    detail: signed ? 'DS record published, answers validated' : 'no DS record',
  }
}

/** Runs a check that may throw, so one failure does not hide the rest. */
async function attempt(
  name: string,
  run: () => Promise<Check>,
): Promise<Check> {
  try {
    return await run()
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    return { name, ok: false, detail }
  }
}

export async function checkLive(origin: string): Promise<Check[]> {
  const site = new URL(origin)
  const host = site.hostname
  const home = `https://${host}/`

  const checks = await Promise.all([
    attempt('https', async () => {
      const response = await fetch(home)
      return {
        name: 'https',
        ok: response.ok,
        detail: `${response.status} ${home}`,
      }
    }),
    attempt('http → https', async () => {
      const { status, location } = await head(`http://${host}/list`)
      return redirectCheck(
        'http → https',
        status,
        location,
        `https://${host}/list`,
      )
    }),
    attempt('www → apex', async () => {
      const { status, location } = await head(`https://www.${host}/`)
      return redirectCheck('www → apex', status, location, home)
    }),
    attempt('certificate', async () =>
      certificateCheck(await certificateEnd(host)),
    ),
    attempt('content security policy', async () =>
      policyCheck(await (await fetch(home)).text()),
    ),
    attempt('security.txt', async () => {
      const response = await fetch(`https://${host}/.well-known/security.txt`)
      if (!response.ok) {
        return { name: 'security.txt', ok: false, detail: `${response.status}` }
      }
      return securityTxtCheck(await response.text())
    }),
    attempt('CAA', async () => caaCheck(await dns.resolveCaa(host))),
    attempt('DNSSEC', () => dnssec(host)),
  ])

  const sitemap = await attempt('sitemap', async () => {
    const xml = await (await fetch(`https://${host}/sitemap.xml`)).text()
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    const broken: string[] = []
    for (const url of urls) {
      const response = await fetch(url)
      if (!response.ok) broken.push(`${response.status} ${url}`)
    }
    return {
      name: 'sitemap',
      ok: urls.length > 0 && broken.length === 0,
      detail: broken.length
        ? broken.join(', ')
        : urls.length
          ? `all ${urls.length} addresses answer`
          : 'no addresses in the sitemap',
    }
  })

  return [...checks, sitemap]
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve('scripts/check-live.ts')
) {
  const origin = process.argv[2] ?? 'https://murha.me'
  const checks = await checkLive(origin)
  for (const check of checks) {
    console.log(
      `${check.ok ? 'ok  ' : 'FAIL'}  ${check.name.padEnd(24)} ${check.detail}`,
    )
  }
  if (checks.some((check) => !check.ok)) process.exitCode = 1
}
