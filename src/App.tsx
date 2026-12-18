import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { BootScreen } from '@/boot/BootScreen'
import { getStorage, markBooted, shouldShowBoot } from '@/boot/bootOnce'
import { ListPage } from '@/list/ListPage'
import { NotFound } from '@/notfound/NotFound'
import { isKnownPath, parseRoute } from '@/router/route'
import { routeTitle } from '@/router/title'
import { strings } from '@/strings'

// the desktop, its windows and the terminal are a chunk of their own: the
// boot screen, the list and the 404 page show without them
const loadDesktop = () => import('@/desktop/Desktop')
const Desktop = lazy(() =>
  loadDesktop().then((module) => ({ default: module.Desktop })),
)

type Screen = 'boot' | 'desktop' | 'list' | 'notFound'

function firstScreen(): Screen {
  const { pathname, search } = window.location
  if (!isKnownPath(pathname)) return 'notFound'
  const route = parseRoute(pathname)
  // the list is for reading: no boot screen in front of it
  if (route.name === 'list') return 'list'
  const linked = route.name === 'project'
  return shouldShowBoot(search, getStorage(), linked) ? 'boot' : 'desktop'
}

function App() {
  const [screen, setScreen] = useState<Screen>(firstScreen)
  const openDesktop = useCallback(() => setScreen('desktop'), [])

  useEffect(() => {
    if (screen === 'boot') {
      markBooted(getStorage())
      // while the boot plays, so the desktop is there when it ends
      void loadDesktop()
    }
    // the desktop names the tab after what is open, see useHistorySync
    if (screen === 'list') document.title = routeTitle({ name: 'list' })
    if (screen === 'notFound') document.title = strings.notFound.pageTitle
  }, [screen])

  if (screen === 'notFound') {
    return <NotFound path={window.location.pathname} />
  }
  if (screen === 'list') return <ListPage />
  if (screen === 'boot') {
    return <BootScreen onExit={openDesktop} />
  }

  return (
    <Suspense fallback={null}>
      <Desktop />
    </Suspense>
  )
}

export default App
