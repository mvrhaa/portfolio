import { strings } from '@/strings'

export function formatUptime(ms: number) {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 1) return 'less than a minute'
  if (minutes === 1) return '1 min'
  return `${minutes} mins`
}

/** The key: value rows neofetch prints next to the logo. */
export function systemInfo(uptimeMs: number): [string, string][] {
  const t = strings.terminal
  return [
    ...t.neofetch.map(([key, value]) => [key, value] as [string, string]),
    [t.uptime, formatUptime(uptimeMs)],
  ]
}

/** The card's title: who is looking at which machine. */
export function systemTitle(user: string) {
  return `${user}@${strings.terminal.host}`
}
