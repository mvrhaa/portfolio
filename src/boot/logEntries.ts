import { projects } from '@/content/registry'
import { strings } from '@/strings'
import type { LogEntry } from './logLine'

/**
 * The boot log from strings.ts, with {projects} replaced by how many
 * project folders content/projects really holds, so a new folder shows
 * up here too without touching src/.
 */
export function bootLog(projectCount = projects.length): LogEntry[] {
  return strings.boot.log.map((entry) => ({
    ...entry,
    status: entry.status.replace('{projects}', String(projectCount)),
  }))
}
