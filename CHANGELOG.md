# Changelog

Every release of murha.me. Versions follow [semantic versioning](https://semver.org/); the image of each is `ghcr.io/mvrhaa/portfolio:<version>`, signed with cosign, with its SBOM attached to the GitHub release.

## 1.0.0

The first release: the site at https://murha.me, with real projects and everything that checks, builds and ships it.

### The site

- A boot screen, then a desktop with windows for projects, experience, about, contact, achievements, now and a terminal with history, completion, pipes and grep.
- Seven real projects, each with a case, a cover and, where there is one, statistics drawn from its git history or a demo.
- `/list`: every project and text on one plain page, for a phone, a search engine or a screen reader. Every page is prerendered, with its own title, description and link preview.
- On a phone windows are sheets over the whole screen with back; a tap boots.
- Keyboard all the way: Tab leaves the terminal, arrows move between icons and projects, Escape closes the window in front.
- `system.info` and `uname -a`: the commit the site was built from, the image, and the checks it passed.

### Quality

- End-to-end tests on a desktop, on a phone and by keyboard alone, against the build and against the container.
- Lighthouse on a phone in CI: the build fails below 90 for performance, best practices and SEO, below 95 for accessibility, or over 200 KB of JavaScript on the first load.
- Content checks fail on a broken `project.json`, `stats.json` or a placeholder left in a text.

### Security

- A strict Content Security Policy in every page, and a stricter one written into every demo; demos run in a sandboxed iframe and reach nothing outside their folder.
- `/.well-known/security.txt`.
- Semgrep, Gitleaks and CodeQL on every pull request, OpenSSF Scorecard on `main`; `npm audit` on what ships; every action pinned to a commit; Dependabot weekly, for releases at least a week old.
- A weekly check of the live site: https, redirects, the certificate, the policy, `security.txt`, CAA, DNSSEC and every page in the sitemap.

### Delivery

- GitHub Pages at murha.me from every push to `main`, rollback to any commit on `main` by running the workflow.
- A container image: nginx only, non-root, read-only, no capabilities, the same headers and policy. Built for amd64 and arm64, scanned by Trivy, tested end to end, signed with cosign and shipped with an SPDX SBOM.
- The repository and its settings as Terraform in `infra/github`, checked with tflint and Checkov.
