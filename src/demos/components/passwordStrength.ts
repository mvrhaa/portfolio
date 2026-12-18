export const strengthLevels = [
  'very weak',
  'weak',
  'fair',
  'strong',
  'very strong',
] as const

export type StrengthLevel = (typeof strengthLevels)[number]

export type PasswordReport = {
  bits: number
  level: StrengthLevel
  crackTime: string
  warning?: string
}

/** guesses per second of an offline attack on a fast hash */
export const GUESSES_PER_SECOND = 1e10

// a few of the passwords every list of leaks starts with
const common = new Set([
  '123456',
  '123456789',
  'password',
  'qwerty',
  '12345678',
  '111111',
  '1234567890',
  'letmein',
  'admin',
  'welcome',
  'iloveyou',
  'monkey',
  'dragon',
  'football',
  'abc123',
  'password1',
  'qwerty123',
])

/** How many characters each kind of character could have been. */
function poolSize(password: string) {
  let pool = 0
  if (/[a-z]/.test(password)) pool += 26
  if (/[A-Z]/.test(password)) pool += 26
  if (/[0-9]/.test(password)) pool += 10
  if (/[^a-zA-Z0-9]/.test(password)) pool += 33
  return pool
}

/**
 * A rough strength estimate: length times the bits of its kinds of
 * characters, less for repeats and for the most common passwords.
 */
export function describePassword(password: string): PasswordReport {
  const length = [...password].length
  if (length === 0) {
    return { bits: 0, level: 'very weak', crackTime: 'instantly' }
  }

  if (common.has(password.toLowerCase())) {
    return {
      bits: 1,
      level: 'very weak',
      crackTime: 'instantly',
      warning: 'one of the most common passwords: it is tried first',
    }
  }

  const unique = new Set(password).size
  // aaaaaa is not six random characters
  const effective = Math.min(length, unique * 2)
  const bits = effective * Math.log2(Math.max(poolSize(password), 2))
  const level =
    bits < 28
      ? 'very weak'
      : bits < 36
        ? 'weak'
        : bits < 60
          ? 'fair'
          : bits < 80
            ? 'strong'
            : 'very strong'

  return {
    bits,
    level,
    crackTime: duration(2 ** bits / 2 / GUESSES_PER_SECOND),
    warning:
      unique * 2 < length
        ? 'the same characters over and over add little'
        : undefined,
  }
}

const units: [string, number][] = [
  ['year', 365.25 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
]

/** 3 hours, 12 years, more than a million years */
export function duration(seconds: number): string {
  if (seconds < 1) return 'instantly'
  const years = seconds / units[0][1]
  if (years >= 1e6) return 'more than a million years'
  for (const [unit, size] of units) {
    if (seconds >= size) {
      const count = Math.floor(seconds / size)
      return `${count} ${unit}${count === 1 ? '' : 's'}`
    }
  }
  return 'instantly'
}
