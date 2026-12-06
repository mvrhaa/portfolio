export type Tone = 'fg' | 'red' | 'dim'

const TONES: Record<string, Tone | undefined> = {
  '.': 'fg',
  r: 'red',
  d: 'dim',
}

export type Segment = {
  text: string
  tone?: Tone
}

export function maskRuns(line: string, mask = ''): Segment[] {
  const segments: Segment[] = []

  for (let column = 0; column < line.length; column++) {
    const tone = TONES[mask[column] ?? ' ']
    const last = segments.at(-1)

    if (last && last.tone === tone) {
      last.text += line[column]
    } else {
      segments.push({ text: line[column], tone })
    }
  }

  return segments
}
