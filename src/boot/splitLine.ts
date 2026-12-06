export type RedRun = [row: number, start: number, end: number]

type Segment = {
  text: string
  red: boolean
}

export function splitLine(line: string, runs: RedRun[]): Segment[] {
  const segments: Segment[] = []
  let cursor = 0

  for (const [, start, end] of [...runs].sort((a, b) => a[1] - b[1])) {
    if (start > cursor) {
      segments.push({ text: line.slice(cursor, start), red: false })
    }
    segments.push({ text: line.slice(start, end), red: true })
    cursor = end
  }

  if (cursor < line.length) {
    segments.push({ text: line.slice(cursor), red: false })
  }

  return segments
}
