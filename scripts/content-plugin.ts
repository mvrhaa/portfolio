import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'
import type { ZodType } from 'zod'
import { createProjectRegistry } from '../src/content/createRegistry.ts'
import {
  aboutSchema,
  experienceSchema,
  nowSchema,
} from '../src/content/schema.ts'

const ID = 'virtual:content'
const RESOLVED_ID = `\0${ID}`

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    throw new Error(
      `${path}: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    )
  }
}

/** Parses a text file with its schema, naming the file when it does not fit. */
function readText<T>(path: string, schema: ZodType<T>): T {
  const result = schema.safeParse(readJson(path))
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`)
      .join('; ')
    throw new Error(`${path}: ${details}`)
  }
  return result.data
}

/** The module the site imports content/ from, as JavaScript. */
export function contentModule(contentDirectory: string): string {
  const projectsDirectory = join(contentDirectory, 'projects')
  const records = readdirSync(projectsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((name) => readJson(join(projectsDirectory, name, 'project.json')))

  const content = {
    projects: createProjectRegistry(records),
    about: readText(join(contentDirectory, 'about.json'), aboutSchema),
    now: readText(join(contentDirectory, 'now.json'), nowSchema),
    experience: readText(
      join(contentDirectory, 'experience.json'),
      experienceSchema,
    ),
  }
  return Object.entries(content)
    .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)}`)
    .join('\n')
}

/**
 * import ... from 'virtual:content': content/ checked against the schemas
 * while the site builds, so the browser gets plain data and not zod. A
 * change in content/ reloads the dev server's page.
 */
export function contentPlugin(): Plugin {
  let contentDirectory = ''
  return {
    name: 'content',
    configResolved(config) {
      contentDirectory = resolve(config.root, 'content')
    },
    resolveId(id) {
      return id === ID ? RESOLVED_ID : undefined
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined
      return contentModule(contentDirectory)
    },
    configureServer(server) {
      server.watcher.add(contentDirectory)
      const reload = (file: string) => {
        if (!file.startsWith(contentDirectory) || !file.endsWith('.json')) {
          return
        }
        const module = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('change', reload)
      server.watcher.on('add', reload)
      server.watcher.on('unlink', reload)
    },
  }
}
