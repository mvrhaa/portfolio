import { useEffect } from 'react'
import { useWindowStore } from '@/wm/windowStore'
import { applyRoute, routeOfWindows } from './applyRoute'
import { parseRoute, routePath } from './route'
import { routeTitle } from './title'

/**
 * Keeps the address bar and the project card in step, so a link can be
 * copied at any moment and the browser's back button goes back through
 * the projects that were open:
 *
 * - on load, the address decides: /p/<slug> opens that card, / closes it;
 * - opening, flipping or closing the card adds an entry to the history;
 * - back and forward show what was open at that entry.
 *
 * The tab title follows: the open project, or the portfolio.
 */
export function useHistorySync() {
  useEffect(() => {
    applyRoute(parseRoute(window.location.pathname))
    let shown = routePath(routeOfWindows(useWindowStore.getState().windows))
    document.title = routeTitle(parseRoute(shown))

    const unsubscribe = useWindowStore.subscribe((state) => {
      const path = routePath(routeOfWindows(state.windows))
      // most changes are windows moving: the address changes with the card
      if (path === shown) return
      shown = path
      document.title = routeTitle(parseRoute(path))
      if (path !== window.location.pathname) {
        window.history.pushState(null, '', path)
      }
    })

    const showAddress = () => applyRoute(parseRoute(window.location.pathname))
    window.addEventListener('popstate', showAddress)

    return () => {
      unsubscribe()
      window.removeEventListener('popstate', showAddress)
    }
  }, [])
}
