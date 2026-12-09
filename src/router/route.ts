/** What an address shows: the desktop, or the desktop with a project open. */
export type Route = { name: 'desktop' } | { name: 'project'; slug: string }

const PROJECT_PATH = /^\/p\/([^/]+)\/?$/

/** Reads /p/<slug> as a project; every other address is the desktop. */
export function parseRoute(pathname: string): Route {
  const match = PROJECT_PATH.exec(pathname)
  if (!match) return { name: 'desktop' }
  return { name: 'project', slug: decode(match[1]) }
}

/** The address a route is shared by. */
export function routePath(route: Route): string {
  return route.name === 'project' ? `/p/${encodeURIComponent(route.slug)}` : '/'
}

function decode(segment: string) {
  try {
    return decodeURIComponent(segment)
  } catch {
    // a broken %-escape: keep it as typed, the card says there is no such project
    return segment
  }
}
