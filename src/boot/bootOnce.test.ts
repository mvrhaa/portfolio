import { describe, expect, it } from 'vitest'
import { markBooted, shouldShowBoot } from './bootOnce'

describe('boot once', () => {
  it('shows the boot on the first visit', () => {
    expect(shouldShowBoot('', localStorage)).toBe(true)
  })

  it('skips the boot after it was shown', () => {
    markBooted(localStorage)

    expect(shouldShowBoot('', localStorage)).toBe(false)
  })

  it('shows the boot again with ?boot=1', () => {
    markBooted(localStorage)

    expect(shouldShowBoot('?boot=1', localStorage)).toBe(true)
  })

  it('skips the first boot for a link straight to a project', () => {
    expect(shouldShowBoot('', localStorage, true)).toBe(false)
    expect(shouldShowBoot('?boot=1', localStorage, true)).toBe(true)
  })

  it('shows the boot when storage is blocked', () => {
    const blocked = {
      getItem() {
        throw new Error('blocked')
      },
    } as unknown as Storage

    expect(shouldShowBoot('', blocked)).toBe(true)
    expect(shouldShowBoot('', undefined)).toBe(true)
  })
})
