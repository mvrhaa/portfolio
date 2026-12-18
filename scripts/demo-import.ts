import {
  access,
  cp,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { withDemoPolicy } from './csp'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// src="/assets/…" or href="/favicon.svg": built for the root of a site, so
// in /demos/<slug>/ every one of them would miss. Not //cdn… addresses.
const rootPath = /\b(?:src|href)\s*=\s*["']\/(?!\/)/i

export type ImportedDemo = {
  directory: string
  files: number
}

/**
 * Copies the static build of a project into public/demos/<slug>/, in place
 * of what was there, after checking that it is a build that can run there.
 */
export async function importDemo(
  slug: string,
  distDirectory: string,
  {
    projectsDirectory = resolve('content/projects'),
    demosDirectory = resolve('public/demos'),
  } = {},
): Promise<ImportedDemo> {
  if (!slugPattern.test(slug)) {
    throw new Error(
      'Project slug must contain lowercase letters, numbers, and hyphens.',
    )
  }
  if (!(await exists(join(projectsDirectory, slug, 'project.json')))) {
    throw new Error(
      `No project "${slug}": create it first with npm run new:project -- ${slug}`,
    )
  }

  const dist = resolve(distDirectory)
  if (!(await stat(dist).catch(() => undefined))?.isDirectory()) {
    throw new Error(`${distDirectory} is not a folder`)
  }
  const indexPath = join(dist, 'index.html')
  if (!(await exists(indexPath))) {
    throw new Error(`${distDirectory} has no index.html: is it a build?`)
  }
  if (rootPath.test(await readFile(indexPath, 'utf8'))) {
    throw new Error(
      `${distDirectory}/index.html loads files from the root of the site. ` +
        'Build it with relative paths, for Vite: npx vite build --base=./',
    )
  }

  const directory = join(demosDirectory, slug)
  await rm(directory, { recursive: true, force: true })
  await cp(dist, directory, { recursive: true })
  await addPolicy(directory)
  return { directory, files: await countFiles(directory) }
}

async function exists(path: string) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

/** Every page of the demo gets the demo's Content Security Policy. */
async function addPolicy(directory: string) {
  const entries = await readdir(directory, {
    withFileTypes: true,
    recursive: true,
  })
  for (const entry of entries) {
    if (!entry.isFile() || !/\.html?$/i.test(entry.name)) continue
    const path = join(entry.parentPath, entry.name)
    await writeFile(path, withDemoPolicy(await readFile(path, 'utf8')))
  }
}

async function countFiles(directory: string): Promise<number> {
  const entries = await readdir(directory, {
    withFileTypes: true,
    recursive: true,
  })
  return entries.filter((entry) => entry.isFile()).length
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve('scripts/demo-import.ts')
) {
  const [slug, dist] = process.argv.slice(2)
  if (!slug || !dist) {
    console.error('Usage: npm run demo:import -- <slug> <path/to/dist>')
    process.exitCode = 1
  } else {
    try {
      const { directory, files } = await importDemo(slug, dist)
      console.log(`Copied ${files} files to ${directory}`)
      console.log(
        `In content/projects/${slug}/project.json set:\n` +
          '  "demo": { "type": "iframe", "src": "index.html" }',
      )
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
    }
  }
}
