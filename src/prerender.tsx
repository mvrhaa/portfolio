/*
 * Built for Node, not the browser (vite build --ssr): scripts/prerender.ts
 * renders every address with it into its own HTML file, so each one has
 * its own title and description, and text that reads without JavaScript.
 */
import { renderToString } from 'react-dom/server'
import { projects } from '@/content/registry'
import { ListPage } from '@/list/ListPage'
import { ProjectArticle } from '@/list/ProjectArticle'
import listStyles from '@/list/ListPage.module.css'
import { routePath, type Route } from '@/router/route'
import { routeTitle } from '@/router/title'
import { SITE_DESCRIPTION, SITE_URL } from '@/site'
import { strings } from '@/strings'

export type Page = {
  /** /, /list or /p/<slug> */
  path: string
  title: string
  description: string
  /** the full address, for the canonical link and previews */
  url: string
  /** what goes in #root before the app starts */
  body: string
}

/** Every address the site has, with what a crawler should read there. */
export function pages(): Page[] {
  const routes: Route[] = [
    { name: 'desktop' },
    { name: 'list' },
    ...projects.map((project) => ({
      name: 'project' as const,
      slug: project.slug,
    })),
  ]
  return routes.map(page)
}

function page(route: Route): Page {
  const path = routePath(route)
  const project = route.name === 'project' ? findBySlug(route.slug) : undefined
  return {
    path,
    title: routeTitle(route),
    description: project ? project.summary : SITE_DESCRIPTION,
    url: `${SITE_URL}${path === '/' ? '/' : path}`,
    body: body(route),
  }
}

function findBySlug(slug: string) {
  return projects.find((project) => project.slug === slug)
}

function body(route: Route): string {
  // the list is the same page with or without JavaScript: the app takes it
  // over as it is (hydrateRoot in main.tsx)
  if (route.name === 'list') return renderToString(<ListPage />)

  // the desktop needs JavaScript; without it, the same text as plain HTML
  const project = route.name === 'project' ? findBySlug(route.slug) : undefined
  const content = project ? (
    <div className={listStyles.page}>
      <ProjectArticle project={project} level={2} />
      <p className={listStyles.footer}>
        <a href={routePath({ name: 'list' })}>{strings.list.allProjects}</a>
      </p>
    </div>
  ) : (
    <ListPage />
  )
  return `<noscript>${renderToString(content)}</noscript>`
}
