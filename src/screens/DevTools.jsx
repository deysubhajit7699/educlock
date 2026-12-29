import { useState } from 'react'
import { APP_NAME, APP_VERSION, UPDATE_REPO } from '../config.js'
import { isDeveloper, logIn, logOut, secondsLocked } from '../lib/devAuth.js'
import { changedSections, discardDraft, hasDraft, markPublished, publishable, useContent } from '../lib/content.js'
import { getKey, putFile, setKey } from '../lib/github.js'
import { go } from '../lib/hooks.js'
import { ListRow } from '../components/ui.jsx'
import { useSecretCode } from '../components/SecretCode.jsx'
import { DateEditor, WeeklyEditor } from './panel/Timetable.jsx'
import { Announcement, Faculty, Holidays, Info, Journey, Papers, Profile, Projects, Times } from './panel/pages.jsx'

const PAGES = [
  ['today', 'Today’s changes', 'Teacher, paper or cancel, for one date', 'clock', DateEditor],
  ['week', 'Weekly timetable', 'Every period, both sections', 'calendar', WeeklyEditor],
  ['faculty', 'Teachers', 'Names used everywhere in the app', 'people', Faculty],
  ['papers', 'Papers', 'Codes and names', 'book', Papers],
  ['holidays', 'Holidays', 'Days the college is closed', 'gift', Holidays],
  ['times', 'Class times', 'Period times, and add more periods', 'clock', Times],
  ['info', 'Semester details', 'Semester, session, college', 'cap', Info],
  ['announce', 'Announcement', 'A popup for every student', 'download', Announcement],
  ['profile', 'About you', 'Profile and links', 'person', Profile],
  ['projects', 'Your projects', 'Names and website links', 'book', Projects],
  ['journey', 'Your journey', 'Experience and education', 'moon', Journey],
]
export const PANEL_TITLES = Object.fromEntries(PAGES.map(([id, title]) => [id, title]))
const SECTION_NAMES = {
  info: 'Semester details', periods: 'Class times', papers: 'Papers', faculty: 'Teachers', routine: 'Weekly timetable',
  overrides: 'Date changes', holidays: 'Holidays', profile: 'About you', links: 'Links', journey: 'Journey', projects: 'Projects',
}

function Login({ onDone }) {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (await logIn(phone, code)) return onDone()
      const wait = secondsLocked()
      setError(wait ? `Too many wrong tries. Wait ${wait} seconds.` : 'Wrong phone number or secret code.')
      setCode('')
    } catch {
      setError('Could not check the login on this device.')
    }
    setBusy(false)
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Developer login</h2>
      <label>
        Phone number
        <input type="tel" inputMode="numeric" autoComplete="off" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      </label>
      <label>
        Secret code
        <input type="password" inputMode="numeric" autoComplete="off" value={code} onChange={(e) => setCode(e.target.value)} required />
      </label>
      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button" disabled={busy}>
        {busy ? 'Checking…' : 'Log in'}
      </button>
    </form>
  )
}

function Publish() {
  useContent()
  const [key, setKeyState] = useState(getKey)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState({})
  const [sure, setSure] = useState(false)
  const [json, setJson] = useState('')
  const draft = hasDraft()
  const secret = useSecretCode()

  function saveKey() {
    setKey(typed)
    setKeyState(typed.trim())
    setTyped('')
  }

  // The button always answers: a greyed-out one gave no clue what was missing.
  async function publish() {
    setSure(false)
    if (!draft) return setStatus({ error: 'Nothing to publish yet. Change something from the list below, tap Save, then come back.' })
    if (!key && !typed.trim()) return setStatus({ error: 'Add your publishing key first: paste it in the box below, then tap Publish again.' })
    setBusy(true)
    setStatus({})
    const problem = await secret.refuse()
    if (problem) {
      setBusy(false)
      return setStatus({ error: problem })
    }
    if (!key) saveKey()
    const data = publishable()
    try {
      await putFile('data.json', JSON.stringify(data, null, 2))
      markPublished(data)
      setStatus({ ok: 'Published. Students get it within about 5 minutes of opening the app.' })
    } catch (e) {
      setStatus({ error: e.message })
    }
    setBusy(false)
  }

  async function copyFile() {
    const text = JSON.stringify(publishable(), null, 2)
    setJson(text)
    try {
      await navigator.clipboard.writeText(text)
      setStatus({ ok: 'Copied. Paste it into data.json on GitHub.' })
    } catch {
      setStatus({ ok: 'Press and hold the text below to copy it.' })
    }
  }

  return (
    <div className="card form">
      <h2>Publish</h2>
      <p className="form__status">
        {draft ? `Not yet sent to students: ${changedSections().map((s) => SECTION_NAMES[s]).join(', ')}` : 'Nothing waiting to be published.'}
      </p>
      {draft && secret.field}
      <button className="button" disabled={busy} onClick={publish}>
        {busy ? 'Publishing…' : 'Publish to all students'}
      </button>
      {draft && (
        <button
          className="button button--plain button--danger"
          onClick={() => {
            if (!sure) return setSure(true)
            discardDraft()
            setSure(false)
            setStatus({ ok: 'Changes thrown away.' })
          }}
        >
          {sure ? 'Tap again to throw them away' : 'Discard changes'}
        </button>
      )}
      {status.error && <p className="form__error" role="alert">{status.error}</p>}
      {status.ok && <p className="form__status">{status.ok}</p>}

      {key ? (
        <button
          className="button button--plain"
          onClick={() => {
            setKey('')
            setKeyState('')
          }}
        >
          Remove the publishing key from this phone
        </button>
      ) : (
        <>
          <label>
            Publishing key (GitHub token)
            <input type="password" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="github_pat_…" />
          </label>
          <p className="form__status">
            Needed only once. Make a fine-grained token on GitHub for only {UPDATE_REPO}, with Contents set to Read and write.
            After that, publishing asks just for your secret code.
          </p>
          <button
            className="button button--outline"
            disabled={!typed.trim()}
            onClick={() => {
              saveKey()
              setStatus({})
            }}
          >
            Save key on this phone
          </button>
          <a className="button button--plain" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer noopener">
            Make a key on GitHub
          </a>
          {draft && (
            <button className="button button--plain" onClick={copyFile}>
              Copy data.json instead
            </button>
          )}
          {json && <pre className="form__code">{json}</pre>}
        </>
      )}
    </div>
  )
}

export default function DevTools({ page }) {
  const [signedIn, setSignedIn] = useState(isDeveloper)
  if (!signedIn) return <Login onDone={() => setSignedIn(true)} />

  const Page = PAGES.find(([id]) => id === page)?.[4]
  if (Page) return <Page />

  return (
    <>
      <Publish />
      <div className="card list">
        {PAGES.map(([id, title, note, icon]) => (
          <ListRow key={id} icon={icon} title={title} note={note} onClick={() => go(`developer/tools/${id}`)} />
        ))}
      </div>
      <p className="hint">
        {APP_NAME} {APP_VERSION} · {UPDATE_REPO}
      </p>
      <button
        className="button button--plain"
        onClick={() => {
          logOut()
          setSignedIn(false)
        }}
      >
        Log out
      </button>
    </>
  )
}
