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

## Rollback

**Actions → deploy → Run workflow**, with the full SHA of a commit on `main`. That commit is built and published in place of the current site, in about two minutes. The next push to `main` publishes `main` again, so a rollback that should last is a revert commit.
