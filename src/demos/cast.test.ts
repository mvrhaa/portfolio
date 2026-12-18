import { describe, expect, it } from 'vitest'
import { CastScreen, parseCast, screenAt, type Cast } from './cast'

const v2 = [
  '{"version": 2, "width": 60, "height": 12}',
  '[0.5, "o", "$ "]',
  '[0.6, "i", "l"]',
  '[1.0, "o", "ls\\r\\n"]',
  '[9.0, "o", "a.txt\\r\\n"]',
].join('\n')

function text(screen: CastScreen) {
  return screen
    .spans()
    .map((line) => line.map((span) => span.text).join(''))
    .join('\n')
}

describe('parseCast', () => {
  it('reads the size and what was printed, without the input', () => {
    const cast = parseCast(v2)

    expect(cast.columns).toBe(60)
    expect(cast.rows).toBe(12)
    expect(cast.events.map((event) => event.data)).toEqual([
      '$ ',
      'ls\r\n',
      'a.txt\r\n',
    ])
  })

  it('cuts long pauses down to the idle limit', () => {
    const cast = parseCast(v2)

    expect(cast.events.map((event) => event.time)).toEqual([0.5, 1.0, 2.5])
    expect(cast.duration).toBe(2.5)
  })

  it('keeps the idle limit the recording sets for itself', () => {
    const cast = parseCast(v2.replace('"height": 12', '"idle_time_limit": 3'))

    expect(cast.duration).toBe(4)
  })

  it('reads version 3, where each time is since the event before', () => {
    const cast = parseCast(
      [
        '{"version": 3, "term": {"cols": 100, "rows": 30}}',
        '[0.25, "o", "a"]',
        '[0.25, "o", "b"]',
      ].join('\n'),
    )

    expect(cast.columns).toBe(100)
    expect(cast.events.map((event) => event.time)).toEqual([0.25, 0.5])
  })

  it('refuses what is not a recording', () => {
    expect(() => parseCast('')).toThrow()
    expect(() => parseCast('{"version": 1}')).toThrow(/version/)
    expect(() => parseCast('{"version": 2}\n{"o": 1}')).toThrow(/event/)
  })
})

describe('CastScreen', () => {
  it('prints lines and overwrites after a carriage return', () => {
    const screen = new CastScreen()
    screen.write('loading 10%\rloading 99%\r\ndone')

    expect(text(screen)).toBe('loading 99%\ndone')
  })

  it('takes backspace and erase to the end of the line', () => {
    const screen = new CastScreen()
    screen.write('lss\b\x1b[K -la')

    expect(text(screen)).toBe('ls -la')
  })

  it('turns colours into the styles of the site', () => {
    const screen = new CastScreen()
    screen.write('\x1b[1mok\x1b[0m \x1b[31mfail\x1b[39m \x1b[90mnote\x1b[m')

    expect(screen.spans()[0]).toEqual([
      { text: 'ok', style: 'bold' },
      { text: ' ', style: '' },
      { text: 'fail', style: 'accent' },
      { text: ' ', style: '' },
      { text: 'note', style: 'dim' },
    ])
  })

  it('skips other escape sequences, even split between events', () => {
    const screen = new CastScreen()
    screen.write('a\x1b]0;title\x07b\x1b[?25')
    screen.write('lc\x1b')
    screen.write('[1md')

    expect(text(screen)).toBe('abcd')
    expect(screen.spans()[0].at(-1)).toEqual({ text: 'd', style: 'bold' })
  })

  it('clears the screen', () => {
    const screen = new CastScreen()
    screen.write('old\r\nlines\x1b[H\x1b[2Jnew')

    expect(text(screen)).toBe('new')
  })

  it('keeps only the last lines', () => {
    const screen = new CastScreen(3)
    screen.write('1\n2\n3\n4\n5')

    expect(text(screen)).toBe('3\n4\n5')
  })
})

describe('screenAt', () => {
  it('shows what was printed up to a moment', () => {
    const cast: Cast = parseCast(v2)

    expect(text(screenAt(cast, 0))).toBe('')
    expect(text(screenAt(cast, 1))).toBe('$ ls\n')
    expect(text(screenAt(cast, cast.duration))).toBe('$ ls\na.txt\n')
  })
})
