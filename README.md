# murha.me

[![ci](https://github.com/mvrhaa/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/mvrhaa/portfolio/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/mvrhaa/portfolio/badge)](https://scorecard.dev/viewer/?uri=github.com/mvrhaa/portfolio)

Personal portfolio styled as a small operating system: a boot screen first, then a desktop with windows for projects, about, contact and a terminal.

Built with Vite, React and TypeScript. The site is fully static.

## Requirements

- Node.js 22.12 or newer (CI uses 26)
- npm

## Getting started

```sh
npm install
npm run dev
```

The dev server runs at http://localhost:5173.

## Scripts

| Command                                | What it does                                           |
| -------------------------------------- | ------------------------------------------------------ |
| `npm run dev`                          | start the dev server                                   |
| `npm run build`                        | typecheck, build into `dist/` and prerender every page |
| `npm run preview`                      | serve the production build locally                     |
| `npm run lint`                         | run ESLint                                             |
| `npm run typecheck`                    | run the TypeScript compiler, no output                 |
| `npm test`                             | run unit tests with Vitest                             |
| `npm run test:e2e`                     | run end-to-end tests with Playwright                   |
| `npm run lighthouse`                   | score the built site with Lighthouse, as on a phone    |
| `npm run validate-content`             | check every project.json and text in `content/`        |
| `npm run new:project -- <slug>`        | start a project folder from `templates/project`        |
| `npm run stats -- <slug> <repo>`       | write a project's `stats.json` from its git log        |
| `npm run demo:import -- <slug> <dist>` | copy a static build into `public/demos/<slug>/`        |
| `npm run format`                       | format all files with Prettier                         |
| `npm run format:check`                 | check formatting without writing                       |

The first `npm run test:e2e` needs a browser: `npx playwright install chromium`.

## Project structure

```
content/      projects and texts as data
templates/    the folder new:project copies
scripts/      build and content scripts
deploy/       Pages and domain setup, nginx config for the image
infra/github/ the repository and its settings as Terraform
e2e/          end-to-end tests (Playwright)
src/
  boot/       boot screen
  desktop/    desktop, icons, taskbar
  wm/         window manager
  apps/       windows: projects, project card, about, contact, terminal
  router/     /p/<slug> links and the browser history
  stats/      statistics: a project's git history drawn on a canvas
  demos/      project demos
  content/    content schema and registry
```

Every project has its own address, `/p/<slug>`, that opens the desktop with its card in front.

## Add a project in 5 minutes

A new project is one pull request that touches only `content/` (and `public/demos/` for a demo), never `src/`. Its card, its `/p/<slug>` page, the `/list` entry, the sitemap and the terminal's `ls projects` all come from the folder.

1. **Start the folder** from the template:

   ```sh
   npm run new:project -- minibank
   ```

   This copies `templates/project/` to `content/projects/minibank/` with the slug and the year filled in.

2. **Fill in `project.json`** and replace `cover.webp` (shown on the card, about 16:9):

   ```json
   {
     "slug": "minibank",
     "title": "minibank",
     "year": 2026,
     "tags": ["java", "backend"],
     "role": "Design and code",
     "stack": ["Java 17", "Spring Boot", "PostgreSQL"],
     "summary": "One or two sentences: what it does and why it is interesting.",
     "links": { "repo": "https://github.com/mvrhaa/minibank" },
     "cover": "cover.webp",
     "case": "case.md",
     "demo": { "type": "none" },
     "status": "published",
     "order": 5
   }
   ```

   `status` is `in-progress`, `published` or `archived`. `order` sets the place in the list, lowest first. `links` takes `live` and `repo`, both http(s) only. Write the story of the project in `case.md`.

3. **Statistics** (optional): point the script at the project's repository. It keeps only times and line counts, so a private repository is fine.

   ```sh
   npm run stats -- minibank ../minibank
   ```

4. **Demo** (optional): for a frontend, build it with relative paths and import the build; for the other kinds (a terminal recording, a video, screenshots, a component) see [DEMOS.md](DEMOS.md).

   ```sh
   (cd ../some-frontend && npx vite build --base=./)
   npm run demo:import -- some-frontend ../some-frontend/dist
   ```

   Then set `"demo"` in `project.json` to the kind you chose.

5. **Check and open the PR**:

   ```sh
   npm run validate-content   # every project.json and stats.json against the schema
   npm run dev                # look at the card, the statistics and the demo
   git switch -c content/minibank
   git add content public/demos
   git commit -m "add minibank"
   git push -u origin content/minibank
   ```

   CI checks the content, builds the site, runs the end-to-end tests on a desktop and a phone and scores it with Lighthouse. A green PR is ready to merge: nothing has to be tested by hand.

## Statistics

A project with a `stats.json` in its folder gets a `[ statistics ]` button on its card, and `stats <slug>` in the terminal opens the same window. It draws the project's git history as points, one for every two or three changed lines, white for added and red for removed, in four views: clock, timeline, modules and lanes. `←` `→` and `1`–`4` switch them.

`npm run stats -- <slug> <path/to/repo>` writes the file from `git log --numstat`. It keeps only times and line counts, no commit messages, authors or emails, so a private repository can be shown too. Lock files, build output and generated files are left out.

## Demos

A project with a demo gets a `[ run demo ]` button on its card that runs it in a window of its own: a static build in a sandboxed iframe, a recorded terminal session, a video, screenshots or a small React component. [DEMOS.md](DEMOS.md) shows how to prepare each one.

## CI

GitHub Actions runs `npm audit` on the packages that ship to the browser, then lint, format check, typecheck, unit tests, content validation, build and the end-to-end tests on every push to `main` and on every pull request. The end-to-end tests run twice: on a desktop screen, and on a phone (Pixel 7, touch) for the specs in `e2e/*mobile.spec.ts`. The Playwright report is attached to every run as the `playwright-report` artifact.

Last, Lighthouse scores `/`, `/list` and a project page three times each as a phone. The build fails below 90 for performance, best practices and SEO, below 95 for accessibility, or when the first load takes more than 200 KB of JavaScript. The budgets are in `lighthouserc.json`, the reports in the `lighthouse` artifact.

Every action in the workflow is pinned to a commit SHA, with its version in a comment; dependabot opens a PR every Monday for npm packages, actions and base images, and only for releases at least a week old.

`.github/workflows/security.yml` runs Semgrep (the code, the Dockerfile and the workflows) and Gitleaks (the whole git history) on every pull request, on `main` and every Monday. A wrong finding is marked `nosemgrep` where it is, with the reason. CodeQL analyzes the TypeScript and the workflows, and OpenSSF Scorecard rates how the repository is kept (the badge above); their findings and Trivy's go to the Security tab.

CI checks out the full history and runs `npm run stats -- murha-me .` before the build, so the site's own statistics always end at the commit being built.

## Deploy

Every push to `main` is published to https://murha.me by GitHub Pages in about two minutes (`.github/workflows/deploy.yml`): the site is built, unit tested and uploaded, and Pages serves the new version at once. `public/CNAME` holds the domain.

**Rollback**: Actions → _deploy_ → _Run workflow_, with the full SHA of a commit on `main`. That commit is built and published instead. Only commits on `main` are accepted, and only `main` may deploy at all.

How Pages, the environment and the DNS at Namecheap are set up once is in [deploy/github-pages.md](deploy/github-pages.md).

## Container

The production site also ships as a container image: Node builds it, and the image that runs holds only nginx, the built files and the same headers and policy as the site. It runs as an unprivileged user, on port 8080, with a read-only file system and no Linux capabilities.

```sh
docker compose up --build        # http://localhost:8080
```

or without compose:

```sh
docker build -t murha-me .
docker run --rm -p 8080:8080 --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges murha-me
```

`deploy/nginx/` holds the server config the image uses; `scripts/csp.test.ts` keeps its Content Security Policy the same as the one in the pages.

### The published image

CI builds the image for amd64 and arm64 on every pull request, scans it with Trivy (it fails on any HIGH or CRITICAL vulnerability that has a fix) and runs the end-to-end tests against it. `main` and version tags then push it to `ghcr.io/mvrhaa/portfolio`, sign it with cosign, keyless, through GitHub's OIDC token, and attest an SPDX SBOM to the same digest. A version tag also gets a GitHub release with the SBOM attached.

```sh
docker run --rm -p 8080:8080 --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges ghcr.io/mvrhaa/portfolio:main
```

Check that an image was built by this repository's workflow, and read its SBOM:

```sh
cosign verify ghcr.io/mvrhaa/portfolio:main \
  --certificate-identity-regexp '^https://github.com/mvrhaa/portfolio/\.github/workflows/image\.yml@' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
cosign verify-attestation --type spdxjson ghcr.io/mvrhaa/portfolio:main \
  --certificate-identity-regexp '^https://github.com/mvrhaa/portfolio/\.github/workflows/image\.yml@' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```
