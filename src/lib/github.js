/* Publishing from the app: writes a file to the update repo with a key the
   developer pastes in once. The key stays on that phone and is not in the APK. */
import { GITHUB_API, UPDATE_REPO } from '../config.js'

const KEY = 'educlock-gh-token'

export const getKey = () => localStorage.getItem(KEY) ?? ''
export const setKey = (value) => (value ? localStorage.setItem(KEY, value.trim()) : localStorage.removeItem(KEY))

const reason = (status) =>
  status === 401
    ? 'GitHub did not accept the key. It may be mistyped or expired. Remove it below and paste it again.'
    : status === 403 || status === 404
      ? `Your GitHub key is not allowed to write to ${UPDATE_REPO}. On GitHub, edit the key: give it access to that repo and set Contents to Read and write. The same key then works.`
      : status === 409 || status === 422
        ? 'The file changed at the same moment. Please try again.'
        : `GitHub answered with error ${status}.`

/** The message above, plus GitHub's own words when it gives some. */
async function failure(res) {
  const said = await res.json().then((body) => body.message).catch(() => '')
  return new Error(said ? `${reason(res.status)} (GitHub: ${said})` : reason(res.status))
}

function base64(text) {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte)
  return btoa(binary)
}

export async function putFile(path, text) {
  const url = `${GITHUB_API}/repos/${UPDATE_REPO}/contents/${path}`
  const headers = { Authorization: `Bearer ${getKey()}`, Accept: 'application/vnd.github+json' }
  let res
  try {
    const old = await fetch(url, { headers, cache: 'no-store' })
    if (!old.ok && old.status !== 404) throw await failure(old)
    const sha = old.ok ? (await old.json()).sha : undefined
    res = await fetch(url, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ message: `Update ${path} from EduClock`, content: base64(text), sha }),
    })
  } catch (e) {
    throw e instanceof TypeError ? new Error('No internet connection.') : e
  }
  if (!res.ok) throw await failure(res)
}
