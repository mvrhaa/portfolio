export type LogEntry = {
  label: string
  status: string
}

export const LOG_WIDTH = 46

export function formatLogLine({ label, status }: LogEntry, width = LOG_WIDTH) {
  const dots = Math.max(3, width - label.length - status.length - 2)

  return `${label} ${'.'.repeat(dots)} ${status}`
}
