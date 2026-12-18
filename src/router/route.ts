/**
 * What an address shows: the desktop, the desktop with a project open, or
 * the plain list of everything for whoever wants to read, not click.
 */
export type Route =
  { name: 'desktop' } | { name: 'project'; slug: string } | { name: 'list' }

const PROJECT_PATH = /^\/p\/([^/]+)\/?$/
const LIST_PATH = /^\/list\/?$/

/** Reads /p/<slug> as a project, /list as the list; anything else is the desktop. */
export function parseRoute(pathname: string): Route {
  if (LIST_PATH.test(pathname)) return { name: 'list' }
  const match = PROJECT_PATH.exec(pathname)
  if (!match) return { name: 'desktop' }
  return { name: 'project', slug: decode(match[1]) }
}

/** The address a route is shared by. */
export function routePath(route: Route): string {
  if (route.name === 'list') return '/list'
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

/**
 * Whether the site has a page at this address: the desktop, the list or a
 * project. Anything else gets the 404 page. A project that is not in the
 * registry still opens the desktop, whose card says so.
 */
export function isKnownPath(pathname: string): boolean {
  if (['/', '', '/index.html'].includes(pathname)) return true
  return LIST_PATH.test(pathname) || PROJECT_PATH.test(pathname)
}
