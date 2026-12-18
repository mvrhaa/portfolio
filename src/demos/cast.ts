/**
 * asciinema recordings (.cast): a JSON header on the first line, then one
 * event per line. Only what was printed ("o") is kept, at seconds from the
 * start; pauses longer than the idle limit are cut down to it, so a demo
 * never sits still while someone thinks.
 */

export type CastEvent = { time: number; data: string }

export type Cast = {
  columns: number
  rows: number
  events: CastEvent[]
  /** seconds until the last event */
  duration: number
}

/** the longest pause kept when the recording does not set its own */
export const IDLE_LIMIT = 1.5

type Header = {
  version?: number
  width?: number
  height?: number
  term?: { cols?: number; rows?: number }
  idle_time_limit?: number
}

export function parseCast(source: string): Cast {
  const lines = source.split('\n').filter((line) => line.trim() !== '')
  if (lines.length === 0) throw new Error('empty recording')

  const header = JSON.parse(lines[0]) as Header
  if (header.version !== 2 && header.version !== 3) {
    throw new Error(`unsupported recording version: ${header.version}`)
  }
  // v2 gives every event its time from the start, v3 the time since the last
  const relative = header.version === 3
  const idleLimit = header.idle_time_limit ?? IDLE_LIMIT

  const events: CastEvent[] = []
  let previous = 0
  let time = 0
  for (const line of lines.slice(1)) {
    const event = JSON.parse(line) as unknown
    if (!Array.isArray(event) || typeof event[0] !== 'number') {
      throw new Error(`not an event: ${line}`)
    }
    const [at, code, data] = event as [number, unknown, unknown]
    const gap = relative ? at : at - previous
    previous = relative ? previous + at : at
    time += Math.min(Math.max(gap, 0), idleLimit)
    if (code === 'o' && typeof data === 'string') events.push({ time, data })
  }

  return {
    columns: header.width ?? header.term?.cols ?? 80,
    rows: header.height ?? header.term?.rows ?? 24,
    events,
    duration: events.at(-1)?.time ?? 0,
  }
}

/** How a run of characters looks: the few styles a CLI demo uses. */
export type Style = '' | 'bold' | 'dim' | 'accent'

export type Span = { text: string; style: Style }

type Cell = { char: string; style: Style }

/**
 * The text a recording leaves on screen: line breaks, carriage returns,
 * backspace, erase to the end of the line, clear screen and colours. Every
 * other escape sequence is skipped rather than printed.
 */
export class CastScreen {
  private lines: Cell[][] = [[]]
  private row = 0
  private column = 0
  private style: Style = ''
  /** an escape sequence cut in two by the recording, kept for the next part */
  private pending = ''

  private readonly maxLines: number

  constructor(maxLines = 500) {
    this.maxLines = maxLines
  }

  write(data: string) {
    const input = this.pending + data
    this.pending = ''
    let i = 0
    while (i < input.length) {
      const char = input[i]
      if (char === '\x1b') {
        const end = this.escape(input, i)
        if (end < 0) {
          this.pending = input.slice(i)
          return
        }
        i = end
        continue
      }
      if (char === '\n') this.newLine()
      else if (char === '\r') this.column = 0
      else if (char === '\b') this.column = Math.max(0, this.column - 1)
      else if (char === '\t') this.column += 8 - (this.column % 8)
      else if (char >= ' ') this.put(char)
      i++
    }
  }

  /** The screen as lines of styled runs, ready to render. */
  spans(): Span[][] {
    return this.lines.map((line) => {
      const spans: Span[] = []
      for (const cell of line) {
        const last = spans.at(-1)
        if (last && last.style === cell.style) last.text += cell.char
        else spans.push({ text: cell.char, style: cell.style })
      }
      return spans
    })
  }

  private put(char: string) {
    const line = this.lines[this.row]
    while (line.length < this.column) line.push({ char: ' ', style: '' })
    line[this.column] = { char, style: this.style }
    this.column++
  }

  private newLine() {
    this.row++
    this.column = 0
    if (this.row >= this.lines.length) this.lines.push([])
    if (this.lines.length > this.maxLines) {
      this.lines.shift()
      this.row--
    }
  }

  private clear() {
    this.lines = [[]]
    this.row = 0
    this.column = 0
  }

  /** Reads the escape sequence at start; where it ends, or -1 if cut off. */
  private escape(input: string, start: number): number {
    const kind = input[start + 1]
    if (kind === undefined) return -1

    if (kind === '[') {
      let end = start + 2
      while (end < input.length && !/[@-~]/.test(input[end])) end++
      if (end >= input.length) return -1
      this.control(input.slice(start + 2, end), input[end])
      return end + 1
    }

    if (kind === ']') {
      // a window title and the like: up to BEL or ESC \
      for (let end = start + 2; end < input.length; end++) {
        if (input[end] === '\x07') return end + 1
        if (input[end] === '\x1b' && input[end + 1] === '\\') return end + 2
      }
      return -1
    }

    return start + 2
  }

  private control(parameters: string, command: string) {
    const numbers = parameters
      .replace(/^\?/, '')
      .split(';')
      .map((value) => Number.parseInt(value, 10) || 0)

    if (command === 'm') {
      for (const code of numbers) this.style = styleFor(code, this.style)
    } else if (command === 'K') {
      const line = this.lines[this.row]
      if (numbers[0] === 0) line.splice(this.column)
      else if (numbers[0] === 2) this.lines[this.row] = []
    } else if (command === 'J' && numbers[0] >= 2) {
      this.clear()
    }
  }
}

function styleFor(code: number, current: Style): Style {
  if (code === 0 || code === 22 || code === 39) return ''
  if (code === 1) return 'bold'
  if (code === 2 || code === 90) return 'dim'
  if (code === 31 || code === 91 || code === 35 || code === 95) return 'accent'
  return current
}

/** Everything printed up to time, on a fresh screen. */
export function screenAt(cast: Cast, time: number): CastScreen {
  const screen = new CastScreen()
  for (const event of cast.events) {
    if (event.time > time) break
    screen.write(event.data)
  }
  return screen
}
