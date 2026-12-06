import { useCallback, useState } from 'react'
import { BootScreen } from '@/boot/BootScreen'
import { Desktop } from '@/desktop/Desktop'

type Screen = 'boot' | 'desktop'

function App() {
  const [screen, setScreen] = useState<Screen>('boot')
  const openDesktop = useCallback(() => setScreen('desktop'), [])

  if (screen === 'boot') {
    return <BootScreen onExit={openDesktop} />
  }

  return <Desktop />
}

export default App
