import { z } from 'zod'

const demoSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('none'),
  }),
  z.object({
    type: z.literal('iframe'),
    src: z.string().min(1),
  }),
  z.object({
    type: z.literal('video'),
    src: z.string().min(1),
    poster: z.string().min(1).optional(),
  }),
  z.object({
    type: z.literal('terminal'),
    src: z.string().min(1),
  }),
  z.object({
    type: z.literal('gallery'),
    images: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal('component'),
    entry: z.string().min(1),
  }),
  z.object({
    type: z.literal('fixtures'),
    data: z.string().min(1),
  }),
])

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be URL-safe'),
  title: z.string().min(1),
  year: z.number().int().min(1970).max(2100),
  tags: z.array(z.string().min(1)).default([]),
  role: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1),
  summary: z.string().min(1),
  links: z
    .object({
      live: z.url().optional(),
      repo: z.url().optional(),
    })
    .default({}),
  cover: z.string().min(1),
  case: z.string().min(1).optional(),
  demo: demoSchema.default({ type: 'none' }),
  status: z.enum(['in-progress', 'published', 'archived']),
  order: z.number().int().min(0),
})

export type Project = z.infer<typeof projectSchema>
