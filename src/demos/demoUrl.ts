/** Where the files of a project's demo are served from. */
export function demoUrl(slug: string, file: string): string {
  return `/demos/${slug}/${file}`
}
