import type { Project } from './schema'

type AssetUrl = string

const coverModules = import.meta.glob('/content/projects/*/cover.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, AssetUrl>

const galleryModules = import.meta.glob(
  '/content/projects/*/gallery/*.{webp,png,jpg,jpeg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
) as Record<string, AssetUrl>

const caseModules = import.meta.glob('/content/projects/*/case.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

export type ProjectAssets = {
  cover: string
  gallery: string[]
  case?: string
}

export function createProjectAssets(
  project: Project,
  covers: Record<string, string> = coverModules,
  gallery: Record<string, string> = galleryModules,
  cases: Record<string, string> = caseModules,
): ProjectAssets {
  const basePath = `/content/projects/${project.slug}`
  const galleryFiles = Object.entries(gallery)
    .filter(([path]) => path.startsWith(`${basePath}/gallery/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url)

  return {
    cover: covers[`${basePath}/cover.webp`] ?? project.cover,
    gallery: galleryFiles,
    case: cases[`${basePath}/case.md`],
  }
}

/** The pictures in a project's gallery/ folder, by file name. */
export function galleryImages(
  slug: string,
  gallery: Record<string, string> = galleryModules,
): Record<string, AssetUrl> {
  const folder = `/content/projects/${slug}/gallery/`
  return Object.fromEntries(
    Object.entries(gallery)
      .filter(([path]) => path.startsWith(folder))
      .map(([path, url]) => [path.slice(folder.length), url]),
  )
}
