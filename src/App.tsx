import { useCallback, useState } from 'react'
import { downloadCv } from '@/apps/cv'
import { BootScreen } from '@/boot/BootScreen'
import { Desktop } from '@/desktop/Desktop'
import { routes } from '@/routes'

type Screen = 'boot' | 'desktop'

function openList() {
  window.location.assign(routes.list)
}

function App() {
  const [screen, setScreen] = useState<Screen>('boot')
  const openDesktop = useCallback(() => setScreen('desktop'), [])

  if (screen === 'boot') {
    return (
      <BootScreen onExit={openDesktop} onList={openList} onCv={downloadCv} />
    )
  }

  return <Desktop />
}

export default App
