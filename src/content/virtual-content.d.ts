/** content/, checked against src/content/schema.ts at build time. */
declare module 'virtual:content' {
  import type { About, Experience, Now, Project } from '@/content/schema'

  /** every content/projects/<slug>/project.json, in folder order */
  export const projects: Project[]
  export const about: About
  export const now: Now
  export const experience: Experience
}
