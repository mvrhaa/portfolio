# murha.me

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

| Command                | What it does                           |
| ---------------------- | -------------------------------------- |
| `npm run dev`          | start the dev server                   |
| `npm run build`        | typecheck and build into `dist/`       |
| `npm run preview`      | serve the production build locally     |
| `npm run lint`         | run ESLint                             |
| `npm run typecheck`    | run the TypeScript compiler, no output |
| `npm test`             | run unit tests with Vitest             |
| `npm run test:e2e`     | run end-to-end tests with Playwright   |
| `npm run format`       | format all files with Prettier         |
| `npm run format:check` | check formatting without writing       |

## Project structure

```
content/      projects and texts as data
scripts/      build and content scripts
deploy/       server and nginx configs
src/
  boot/       boot screen
  desktop/    desktop, icons, taskbar
  wm/         window manager
  apps/       windows: projects, about, contact, terminal
  demos/      project demos
  content/    content schema and registry
```

## CI

GitHub Actions runs lint, format check, typecheck, tests and build on every push to `main` and on every pull request.
