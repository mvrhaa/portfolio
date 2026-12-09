import { describe, expect, it } from 'vitest'
import { projects } from '@/content/registry'
import { strings } from '@/strings'
import { bootLog } from './logEntries'

describe('bootLog', () => {
  it('says how many project folders there really are', () => {
    expect(bootLog()).toContainEqual({
      label: 'mounting /projects',
      status: `${projects.length} found`,
    })
    expect(bootLog(7)).toContainEqual({
      label: 'mounting /projects',
      status: '7 found',
    })
  })

  it('keeps every other line as strings.ts has it', () => {
    const log = bootLog()

    expect(log).toHaveLength(strings.boot.log.length)
    expect(log.map((entry) => entry.status)).not.toContain('{projects} found')
    expect(log[0]).toEqual(strings.boot.log[0])
  })
})
