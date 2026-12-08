const BOOTED_KEY = 'name-os:booted'

export function getStorage(): Storage | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

export function shouldShowBoot(search: string, storage?: Storage): boolean {
  if (new URLSearchParams(search).get('boot') === '1') return true

  try {
    return storage?.getItem(BOOTED_KEY) !== '1'
  } catch {
    return true
  }
}

export function markBooted(storage?: Storage) {
  try {
    storage?.setItem(BOOTED_KEY, '1')
  } catch {
    // storage is full or blocked: the boot will just play again
  }
}

/** Reloads the page on the boot screen, as if it were the first visit. */
export function restartBoot() {
  const url = new URL(window.location.href)
  url.searchParams.set('boot', '1')
  window.location.assign(url)
}
