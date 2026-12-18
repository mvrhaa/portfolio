import { useCallback, useEffect, useState } from 'react'
import { BootScreen } from '@/boot/BootScreen'
import { getStorage, markBooted, shouldShowBoot } from '@/boot/bootOnce'
import { Desktop } from '@/desktop/Desktop'
import { ListPage } from '@/list/ListPage'
import { NotFound } from '@/notfound/NotFound'
import { isKnownPath, parseRoute } from '@/router/route'
import { routeTitle } from '@/router/title'
import { strings } from '@/strings'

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
    if (screen === 'boot') markBooted(getStorage())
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

  return <Desktop />
}

export default App
