import { useCallback, useEffect, useState } from 'react'
import { BootScreen } from '@/boot/BootScreen'
import { getStorage, markBooted, shouldShowBoot } from '@/boot/bootOnce'
import { Desktop } from '@/desktop/Desktop'

type Screen = 'boot' | 'desktop'

function firstScreen(): Screen {
  return shouldShowBoot(window.location.search, getStorage())
    ? 'boot'
    : 'desktop'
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
