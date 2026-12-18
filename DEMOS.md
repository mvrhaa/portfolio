# Demos

A project can run inside the site: its card gets a `[ run demo ]` button that opens a demo window next to it. What runs depends on `demo.type` in the project's `project.json`. There is a template for every kind of project; the last column names a project on the site that uses it.

| type        | for                                                    | files                              | example    |
| ----------- | ------------------------------------------------------ | ---------------------------------- | ---------- |
| `iframe`    | a frontend, a game, a landing page: anything static    | `public/demos/<slug>/`             | —          |
| `iframe`    | the same, when it needs an API: JSON fixtures instead  | `public/demos/<slug>/fixtures/`    | —          |
| `terminal`  | a CLI, a backend or API, a bot, scripts                | `public/demos/<slug>/demo.cast`    | —          |
| `video`     | something heavy, with a GPU or outside services        | `public/demos/<slug>/demo.webm`    | `lod-qaoa` |
| `gallery`   | designs, research, data and ML, reports                | `content/projects/<slug>/gallery/` | `curvelq`  |
| `component` | a small interactive piece, written for this site       | `src/demos/components/<entry>.tsx` | —          |
| `none`      | nothing to show live: the card, the case and the links | —                                  | `murha-me` |

`npm run validate-content` (and so every build) fails when a demo's files are not where its `project.json` says. Paths in `project.json` are relative to the demo's folder: no leading `/`, no `..`, no other sites.

Every player loads only when its demo runs, so a visit that runs no demo loads none of this.

## iframe: a static build

```json
"demo": { "type": "iframe", "src": "index.html" }
```

1. Build the project with relative paths, so it works from `/demos/<slug>/` and not only from the root of a site. For Vite:

   ```sh
   cd ../some-frontend && npx vite build --base=./
   ```

2. Copy the build in. `demo:import` checks it has an `index.html` and no paths from the root of the site, then replaces whatever was in `public/demos/<slug>/`:

   ```sh
   npm run demo:import -- some-frontend ../some-frontend/dist
   ```

3. Set `demo` in `project.json` as above.

The iframe has `sandbox="allow-scripts"` and no `allow-same-origin`. The demo's scripts run, but in an origin of its own: it cannot read this site's `localStorage` or cookies, or reach into the page around it. It also means:

- every request it makes, its own scripts and JSON included, is a cross-origin request. The server answers `/demos/` with `Access-Control-Allow-Origin: *` (GitHub Pages does for every file, `scripts/demos-server.ts` in `npm run dev` and `npm run preview`), so the files of the demo load;
- it has no storage that lasts: `localStorage` throws. Keep state in memory;
- `<script type="module">`, which Vite builds use, works because of that header too;
- it reaches nothing outside its own folder. `demo:import` writes a Content Security Policy into every page it copies (`DEMO_CSP_DIRECTIVES` in `scripts/csp.ts`): the demo's own scripts and styles run, inline ones too, but nothing loads from other sites and nothing is sent to them. A demo that needs data gets it from JSON fixtures, below.

Before the demo is shown, the window asks whether its `index.html` is there; a missing demo says `demo unavailable` instead of a blank or a 404 page.

### When it needs an API: JSON fixtures

A demo must not depend on a running backend: live backends do not go on the portfolio server, every running service is one more way in. Instead, the demo build reads JSON fixtures next to the page.

Send every request of the frontend through one client, and give it a demo mode:

```ts
// src/api.ts in the project
const DEMO = import.meta.env.VITE_DEMO === '1'

export async function get<T>(path: string): Promise<T> {
  const url = DEMO ? `./fixtures${path}.json` : `${API}${path}`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return response.json()
}
```

Build the demo with `VITE_DEMO=1 npx vite build --base=./`, put the answers the screens need in `public/fixtures/` of the project (so they end up in `dist/fixtures/`), and import as usual. Writes (`POST`, `PUT`…) change only what the demo keeps in memory.

## terminal: a recorded session

```json
"demo": { "type": "terminal", "src": "demo.cast" }
```

Record a short session with [asciinema](https://asciinema.org) and put the file in `public/demos/<slug>/`:

```sh
asciinema rec --idle-time-limit 1.5 --cols 80 --rows 20 demo.cast
```

Start the tool, run two or three commands that show what it does, exit. Keep it under a minute. The player:

- plays what was printed, at the recorded pace, with pauses longer than the idle limit cut down (1.5 s unless the file sets its own);
- understands line breaks, `\r` progress lines, backspace, erase line, clear screen and colours: red and magenta show in the accent colour, bright black as dim, bold as bold. Anything else is skipped, so full-screen programs (`vim`, `htop`) do not play well;
- shows the whole session at once with reduced motion.

Read the recording before you commit it: it holds everything the terminal printed, paths, host names and tokens included.

## video: a recording

```json
"demo": { "type": "video", "src": "demo.webm", "poster": "poster.webp" }
```

A 10–30 s screen recording, no sound, 5 MB at most, `webm` (VP9) or `mp4` (H.264). It plays muted, on a loop, and starts by itself unless motion is reduced. The poster is shown before it plays. With ffmpeg:

```sh
ffmpeg -i recording.mov -an -vf "scale=1280:-2" -c:v libvpx-vp9 -b:v 0 -crf 38 demo.webm
ffmpeg -ss 2 -i demo.webm -frames:v 1 -c:v libwebp -quality 80 poster.webp
```

## gallery: screenshots with captions

```json
"demo": {
  "type": "gallery",
  "images": [
    { "file": "01.webp", "caption": "events per hour over one day" },
    "02.webp"
  ]
}
```

3–6 pictures in `content/projects/<slug>/gallery/`, `.webp` preferred (`.png` and `.jpg` work), 1200×675 or so. They show in the order of `images`; a caption is optional, and also the picture's text for screen readers, so say what it shows. `←` `→` flip through them while the demo window is in front.

## component: a piece of React

```json
"demo": { "type": "component", "entry": "my-demo" }
```

For something small and interactive that is easier to rewrite than to embed: a calculator, a visualisation, a form that checks something. Write it in `src/demos/components/<entry>.tsx` with a default export:

```tsx
import type { ComponentDemoProps } from '../demoComponents'

export default function MyDemo({ active }: ComponentDemoProps) {
  return <p>{active ? 'in front' : 'behind'}</p>
}
```

`active` is true while the demo window is in front: listen for keys only then. It runs inside the site, not in a sandbox, so it follows the rules of the site's own code: no requests to other sites, nothing sent anywhere, tests next to it. Every component is a chunk of its own.

## Checklist

- [ ] the demo works with nothing behind it: no server, no keys, no network
- [ ] nothing secret in the files: tokens, `.env`, internal host names, real personal data
- [ ] small: an iframe build of a few hundred KB, a video of 5 MB at most
- [ ] `npm run validate-content` passes
- [ ] opened with `npm run dev`: `[ run demo ]` on the card, the demo runs in its window
