import { useId, useState } from 'react'
import { describePassword, strengthLevels } from './passwordStrength'
import styles from './password-strength.module.css'

/**
 * The example component demo: how long a password would hold out against
 * an offline attack. Everything stays in the page, nothing is sent.
 */
export default function PasswordStrength() {
  const [password, setPassword] = useState('')
  const id = useId()
  const result = describePassword(password)
  const filled = strengthLevels.indexOf(result.level) + 1

  return (
    <div className={styles.demo}>
      <p className={styles.dim}>$ strength --offline</p>
      <label className={styles.field} htmlFor={id}>
        <span>try a password</span>
        <input
          id={id}
          className={styles.input}
          type="text"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="correct horse battery staple"
        />
      </label>
      <div
        className={styles.meter}
        role="meter"
        aria-label="password strength"
        aria-valuemin={0}
        aria-valuemax={strengthLevels.length}
        aria-valuenow={password ? filled : 0}
        aria-valuetext={password ? result.level : 'empty'}
      >
        {strengthLevels.map((level, index) => (
          <span
            key={level}
            className={styles.cell}
            data-filled={Boolean(password) && index < filled}
            data-weak={filled <= 2 || undefined}
          />
        ))}
      </div>
      <dl className={styles.facts}>
        <div>
          <dt className={styles.dim}>strength</dt>
          <dd>{password ? result.level : '—'}</dd>
        </div>
        <div>
          <dt className={styles.dim}>entropy</dt>
          <dd>{password ? `~${Math.round(result.bits)} bits` : '—'}</dd>
        </div>
        <div>
          <dt className={styles.dim}>offline attack, 10¹⁰ guesses/s</dt>
          <dd>{password ? result.crackTime : '—'}</dd>
        </div>
      </dl>
      {result.warning && <p className={styles.warning}>{result.warning}</p>}
      <p className={styles.dim}>
        a rough estimate: length and kinds of characters, with a check for the
        most common passwords. Nothing you type leaves this window.
      </p>
    </div>
  )
}
