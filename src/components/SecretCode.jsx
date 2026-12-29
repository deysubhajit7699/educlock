import { useState } from 'react'
import { checkCode, secondsLocked } from '../lib/devAuth.js'

/** The secret code asked for before anything is sent to students.
 *  `refuse()` gives a message to show, or null when the code is right. */
export function useSecretCode() {
  const [code, setCode] = useState('')

  const field = (
    <label>
      Secret code
      <input type="password" inputMode="numeric" autoComplete="off" name="secret-code" value={code} onChange={(e) => setCode(e.target.value)} />
    </label>
  )

  async function refuse() {
    if (!code.trim()) return 'Type your secret code above, then tap again.'
    const right = await checkCode(code)
    setCode('')
    if (right) return null
    const wait = secondsLocked()
    return wait ? `Too many wrong tries. Wait ${wait} seconds.` : 'Wrong secret code. Nothing was sent.'
  }

  return { field, refuse }
}
