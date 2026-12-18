# GitHub Pages and the domain

murha.me is served by GitHub Pages. `.github/workflows/deploy.yml` builds every push to `main` and publishes `dist/`; `public/CNAME` tells Pages the site's domain. This is done once, by hand.

## 1. Pages in the repository

**Settings → Pages**:

- **Source**: _GitHub Actions_.
- **Custom domain**: `murha.me`, then **Save**. The check goes green once DNS (step 3) is in place.
- **Enforce HTTPS**: on, as soon as GitHub has issued the certificate (a few minutes to an hour after DNS works).

A private repository needs GitHub Pro for Pages; the Student Developer Pack includes it. The site is public either way, the code stays private.

## 2. Who may deploy

**Settings → Environments → github-pages → Deployment branches and tags**: _Selected branches and tags_, only `main`. A workflow from any other branch, even one that edits the workflow file, cannot publish.

## 3. DNS at Namecheap

**Domain List → murha.me → Manage → Advanced DNS**. Remove the parking records Namecheap adds (the `CNAME www → parkingpage...` and the `URL Redirect @`), then add:

| Type  | Host  | Value                       |
| ----- | ----- | --------------------------- |
| A     | `@`   | `185.199.108.153`           |
| A     | `@`   | `185.199.109.153`           |
| A     | `@`   | `185.199.110.153`           |
| A     | `@`   | `185.199.111.153`           |
| AAAA  | `@`   | `2606:50c0:8000::153`       |
| AAAA  | `@`   | `2606:50c0:8001::153`       |
| AAAA  | `@`   | `2606:50c0:8002::153`       |
| AAAA  | `@`   | `2606:50c0:8003::153`       |
| CNAME | `www` | `mvrhaa.github.io.`         |
| CAA   | `@`   | `0 issue "letsencrypt.org"` |

`www.murha.me` and `mvrhaa.github.io` then move to `https://murha.me` by themselves. The CAA record lets only Let's Encrypt, which Pages uses, issue certificates for the domain.

Check from your own machine:

```sh
dig +short murha.me          # the four 185.199.x.153
dig +short www.murha.me      # mvrhaa.github.io. and the same four
```

## 4. Verify the domain

So nobody else can point a Pages site at murha.me if it is ever unlinked from this repository: **your GitHub profile → Settings → Pages → Add a domain**, `murha.me`. GitHub shows a TXT record (`_github-pages-challenge-mvrhaa`); add it in Advanced DNS and press **Verify**.

## 5. DNSSEC

Signs the domain's DNS answers, so a resolver on the way cannot hand out a forged address for murha.me. At Namecheap: **Domain List → murha.me → Manage → Advanced DNS → DNSSEC**: on. It works with Namecheap's own name servers (BasicDNS), which murha.me uses. A few hours later:

```sh
dig +short DS murha.me       # a DS record
dig +dnssec murha.me | grep -c RRSIG   # signed answers
```

## Rollback

**Actions → deploy → Run workflow**, with the full SHA of a commit on `main`. That commit is built and published in place of the current site, in about two minutes. The next push to `main` publishes `main` again, so a rollback that should last is a revert commit.

## Checks of the live site

`.github/workflows/live.yml` runs `npm run check-live` after every deploy and every Monday: https and both redirects, at least two weeks left on the certificate, the Content Security Policy in the page, `security.txt` not expired, the CAA record, DNSSEC, and every address in the sitemap. A failed run is an email from GitHub. `npm run check-live` works from any machine.

Outside scanners to run by hand after a big change:

- [SSL Labs](https://www.ssllabs.com/ssltest/analyze.html?d=murha.me): the TLS that GitHub Pages serves, A expected.
- [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory/analyze?host=murha.me) and [securityheaders.com](https://securityheaders.com/?q=murha.me): they read HTTP headers, which Pages does not let a site set. The policy is in a `<meta>` tag instead, which browsers enforce the same way but these scanners do not count, so their grade stays low by design.
