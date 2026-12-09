import { useCallback, useEffect, useState } from 'react'
import { BootScreen } from '@/boot/BootScreen'
import { getStorage, markBooted, shouldShowBoot } from '@/boot/bootOnce'
import { Desktop } from '@/desktop/Desktop'
import { parseRoute } from '@/router/route'

type Screen = 'boot' | 'desktop'

function firstScreen(): Screen {
  const { pathname, search } = window.location
  const linked = parseRoute(pathname).name === 'project'
  return shouldShowBoot(search, getStorage(), linked) ? 'boot' : 'desktop'
}

function App() {
  const [screen, setScreen] = useState<Screen>(firstScreen)
  const openDesktop = useCallback(() => setScreen('desktop'), [])

  useEffect(() => {
    if (screen === 'boot') markBooted(getStorage())
  }, [screen])

  if (screen === 'boot') {
    return <BootScreen onExit={openDesktop} />
  }

  return <Desktop />
}

export default App
