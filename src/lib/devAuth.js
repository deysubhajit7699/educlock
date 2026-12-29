// Developer sign-in, checked on the phone itself (the app has no server).
// Only a salted hash is stored. This keeps students out of the developer
// screen; it is not strong security, because a short code can be guessed by
// anyone who takes the APK apart. Never put tokens or private data behind it.
// To change the login, run scripts/dev-login-hash.mjs.
const SALT = '1f8aab218bb16f813ddb1d239a06d99d'
const HASH = 'fa9538a1ba076c5163aec02ba3f4ec7701a3d4fa241b7369037c29c8676f953d'

const SESSION = 'educlock-dev'
const PHONE = 'educlock-dev-phone'
const TRIES = 'educlock-dev-tries'
const LOCK = 'educlock-dev-locked-until'

const bytes = (hex) => Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16))
const toHex = (buffer) => Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('')

/** Accepts +91, spaces and dashes. */
const tenDigits = (phone) => phone.replace(/\D/g, '').slice(-10)

/** Stays signed in until Log out or the app is closed. */
export const isDeveloper = () => sessionStorage.getItem(SESSION) === 'yes' && !!sessionStorage.getItem(PHONE)

export const logOut = () => {
  sessionStorage.removeItem(SESSION)
  sessionStorage.removeItem(PHONE)
}

/** Asks for the code again, for the signed-in number. Same lock as the login. */
export const checkCode = (code) => logIn(sessionStorage.getItem(PHONE) ?? '', code)

export const secondsLocked = () => Math.max(0, Math.ceil((Number(localStorage.getItem(LOCK) ?? 0) - Date.now()) / 1000))

/** True when both match. Five wrong tries in a row lock the form for a minute. */
export async function logIn(phone, code) {
  if (secondsLocked()) return false
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(`${tenDigits(phone)}:${code.trim()}`), 'PBKDF2', false, ['deriveBits'])
  const derived = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(SALT), iterations: 300000 }, key, 256)
  if (toHex(derived) === HASH) {
    localStorage.removeItem(TRIES)
    sessionStorage.setItem(SESSION, 'yes')
    sessionStorage.setItem(PHONE, tenDigits(phone))
    return true
  }
  const tries = Number(localStorage.getItem(TRIES) ?? 0) + 1
  if (tries >= 5) {
    localStorage.setItem(LOCK, String(Date.now() + 60000))
    localStorage.removeItem(TRIES)
  } else localStorage.setItem(TRIES, String(tries))
  return false
}
