import { z } from 'zod'

// no compiled validators: zod would probe for them with new Function, and
// the site's Content Security Policy blocks eval (scripts/csp.ts)
z.config({ jitless: true })

/**
 * A file of the demo, inside public/demos/<slug>/: a plain relative path,
 * never an address on another site or a way out of the folder.
 */
const demoFile = z
  .string()
  .regex(
    /^(?![./])(?!.*\.\.)(?!.*\/\/)[\w./-]+$/,
    'must be a file in public/demos/<slug>/, like index.html',
  )

/** A picture in content/projects/<slug>/gallery/, by its file name. */
const galleryFile = z
  .string()
  .regex(
    /^[\w-][\w.-]*\.(webp|png|jpe?g)$/,
    'must be a .webp, .png or .jpg file in gallery/',
  )

/** A gallery picture: its file, or its file and what it shows. */
const galleryImage = z.union([
  galleryFile,
  z.object({ file: galleryFile, caption: z.string().min(1).optional() }),
])

export type GalleryImage = z.infer<typeof galleryImage>

const demoSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('none'),
  }),
  z.object({
    type: z.literal('iframe'),
    src: demoFile,
  }),
  z.object({
    type: z.literal('video'),
    src: demoFile,
    poster: demoFile.optional(),
  }),
  z.object({
    type: z.literal('terminal'),
    src: demoFile,
  }),
  z.object({
    type: z.literal('gallery'),
    images: z.array(galleryImage).min(1),
  }),
  z.object({
    type: z.literal('component'),
    /** src/demos/components/<entry>.tsx */
    entry: z
      .string()
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'must name a file in src/demos/components/',
      ),
  }),
  // a frontend that needs an API is an iframe demo whose build reads JSON
  // fixtures instead: DEMOS.md shows how
])

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be URL-safe'),
  title: z.string().min(1),
  year: z.number().int().min(1970).max(2100),
  tags: z.array(z.string().min(1)).default([]),
  role: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  summary: z.string().min(1),
  // http and https only: a javascript: link would run on this site
  links: z
    .object({
      live: z.httpUrl().optional(),
      repo: z.httpUrl().optional(),
    })
    .default({}),
  cover: z.string().min(1),
  case: z.string().min(1).optional(),
  demo: demoSchema.default({ type: 'none' }),
  status: z.enum(['in-progress', 'published', 'archived']),
  order: z.number().int().min(0),
})

export type Project = z.infer<typeof projectSchema>

const count = z.number().int().min(0)

/**
 * content/projects/<slug>/stats.json, written by npm run stats from the
 * project's git log: when each commit was and how many lines it changed
 * where. Only times and numbers, no messages or authors.
 */
export const statsSchema = z
  .object({
    /** the first commit, with its time zone offset */
    from: z.iso.datetime({ offset: true }),
    folders: z.array(z.string().min(1)).min(1),
    types: z.array(z.string().min(1)).min(1),
    /** [minutes after from, [[folder, type, added, removed]…]], oldest first */
    commits: z
      .array(
        z.tuple([count, z.array(z.tuple([count, count, count, count])).min(1)]),
      )
      .min(1),
  })
  .superRefine((stats, context) => {
    stats.commits.forEach(([minutes, changes], index) => {
      const previous = stats.commits[index - 1]
      if (previous && minutes < previous[0]) {
        context.addIssue({
          code: 'custom',
          path: ['commits', index, 0],
          message: 'commits must be oldest first',
        })
      }
      changes.forEach(([folder, type], change) => {
        if (folder >= stats.folders.length || type >= stats.types.length) {
          context.addIssue({
            code: 'custom',
            path: ['commits', index, 1, change],
            message: 'folder or type is not in the lists',
          })
        }
      })
    })
  })

export type Stats = z.infer<typeof statsSchema>

const text = z.string().min(1)

/** content/about.json: the about.txt window and `cat about.txt`. */
export const aboutSchema = z.object({
  name: text,
  role: text,
  bio: z.array(text).min(1),
  speaks: text,
})

/** content/now.json: what is going on right now. */
export const nowSchema = z.object({
  studying: text,
  workingOn: text,
  learning: z.array(text).min(1),
  /** left out: the row is not shown */
  lookingFor: text.optional(),
})

/** content/experience.json: the experience/ timeline, newest first. */
export const experienceSchema = z
  .array(
    z.object({
      period: text,
      title: text,
      place: text,
      summary: text.optional(),
      kind: z.enum(['work', 'education', 'volunteering']),
    }),
  )
  .min(1)

export type About = z.infer<typeof aboutSchema>
export type Now = z.infer<typeof nowSchema>
export type Experience = z.infer<typeof experienceSchema>

/** Every text file in content/ next to projects/, by its file name. */
export const textSchemas = {
  'about.json': aboutSchema,
  'now.json': nowSchema,
  'experience.json': experienceSchema,
} as const
