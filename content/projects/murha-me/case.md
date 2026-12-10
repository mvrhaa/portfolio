# murha.me

The site you are looking at. A portfolio that boots like a small operating system: an ASCII emblem and a boot log first, then a desktop with windows for projects, about, contact and a terminal.

## Problem

A list of links and a CV say little about how someone works. I wanted a place that shows it: projects you can open, read and try, and a site that is itself a project, built and checked the way I would build anything else.

## What I did

- Designed it from scratch: a dark palette with one red accent, monospace type, window chrome and an ASCII minotaur drawn from a mask, all from a small set of design tokens.
- Wrote a window manager: drag, resize, focus, minimize and maximize, a taskbar, and a layout that lasts for the visit.
- Kept projects as data. Every project is a folder in `content/` with a `project.json` checked by a zod schema before every build, so a new project needs no change in the code.
- Gave every project its own address, `/p/<slug>`, that works with the browser's back button and in a link sent to someone.
- Built a terminal with history, Tab completion, pipes and grep that lists and opens the same projects as the windows.
- Covered it with unit tests in Vitest and end-to-end tests in Playwright that run on every pull request.

## Result

A fully static site that needs no backend, so there is almost nothing to break into. Its statistics window shows how it was built, drawn from its own git history.
