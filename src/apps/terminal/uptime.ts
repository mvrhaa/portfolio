export function formatUptime(ms: number) {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 1) return 'less than a minute'
  if (minutes === 1) return '1 min'
  return `${minutes} mins`
}
