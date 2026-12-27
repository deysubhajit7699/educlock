import { useState } from 'react'
import { saveSection, useContent, webLink } from '../../lib/content.js'
import { getKey, putFile } from '../../lib/github.js'
import { UPDATE_REPO } from '../../config.js'
import { Field } from '../../components/form.jsx'
import { NoticePopup } from '../../components/popups.jsx'
import ListEditor from './ListEditor.jsx'

const uses = (content, key, code) => {
  const blocks = [
    ...Object.values(content.routine).flatMap((d) => [...d.A, ...d.B]),
    ...content.overrides.filter((o) => o.block).map((o) => o.block),
  ]
  return blocks.some((b) => (key === 'paper' ? b.code === code || b.groups?.some((g) => g.code === code) : b.faculty === code || b.groups?.some((g) => g.faculty === code || g.assist === code)))
}
const taken = (item, others) => others.some((o) => o.code.toLowerCase() === item.code.toLowerCase()) && 'That code is already used.'
const code = (isNew) => ({ key: 'code', label: isNew ? 'Code' : 'Code (cannot change)', readOnly: !isNew })

export function Faculty() {
  const content = useContent()
  return (
    <ListEditor
      name="teacher"
      items={content.faculty}
      row={(f) => ({ badge: f.code, title: f.name })}
      fields={(isNew) => [{ key: 'name', label: 'Name' }, code(isNew)]}
      required={['name', 'code']}
      check={taken}
      inUse={(f) => uses(content, 'faculty', f.code) && 'This teacher is still in the timetable. Change those periods first.'}
      onChange={(next) => saveSection('faculty', next)}
    />
  )
}

const KINDS = [['core', 'Core'], ['lab', 'Lab'], ['ability', 'Ability'], ['multi', 'Multidisciplinary'], ['value', 'Value added']]

export function Papers() {
  const content = useContent()
  return (
    <ListEditor
      name="paper"
      items={content.papers}
      row={(p) => ({ title: p.name, note: `${p.code} · ${p.short}` })}
      fields={(isNew) => [{ key: 'name', label: 'Paper name' }, code(isNew), { key: 'short', label: 'Short name (for the grid)' }, { key: 'kind', label: 'Kind', type: 'select', options: KINDS }]}
      blank={{ kind: 'core' }}
      required={['name', 'code']}
      fromForm={(v) => ({ ...v, short: v.short || v.code })}
      check={taken}
      inUse={(p) => uses(content, 'paper', p.code) && 'This paper is still in the timetable. Change those periods first.'}
      onChange={(next) => saveSection('papers', next)}
    />
  )
}

export function Holidays() {
  const content = useContent()
  const date = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <ListEditor
      name="holiday"
      items={content.holidays}
      row={(h) => ({ title: h.name, note: h.from === h.to ? date(h.from) : `${date(h.from)} to ${date(h.to)}` })}
      fields={() => [{ key: 'name', label: 'Name' }, { key: 'from', label: 'First day', type: 'date' }, { key: 'to', label: 'Last day (empty for one day)', type: 'date' }, { key: 'note', label: 'Note (optional)' }]}
      required={['name', 'from']}
      fromForm={(v) => ({ from: v.from, to: v.to || v.from, name: v.name, ...(v.note ? { note: v.note } : null) })}
      check={(h) => h.to < h.from && 'The last day is before the first day.'}
      onChange={(next) => saveSection('holidays', [...next].sort((a, b) => a.from.localeCompare(b.from)))}
    />
  )
}

/** A single form with its own Save button. */
function FormCard({ title, fields, initial, onSave }) {
  const [values, setValues] = useState(initial)
  const [message, setMessage] = useState({})
  return (
    <form
      className="card form"
      onSubmit={(e) => {
        e.preventDefault()
        const refused = onSave(values)
        setMessage(refused ? { error: refused } : { ok: 'Saved on this phone. Publish to send it to students.' })
      }}
    >
      {title && <h2>{title}</h2>}
      {fields.map((f) => (
        <Field
          key={f.key}
          field={f}
          value={values[f.key]}
          onChange={(v) => {
            setValues({ ...values, [f.key]: v })
            setMessage({})
          }}
        />
      ))}
      {message.error && <p className="form__error" role="alert">{message.error}</p>}
      {message.ok && <p className="form__status">{message.ok}</p>}
      <button type="submit" className="button">Save</button>
    </form>
  )
}

export function Times() {
  const content = useContent()
  const fields = content.periods.flatMap((_, i) => [
    { key: `s${i}`, label: `Period ${i + 1} starts`, type: 'time' },
    { key: `e${i}`, label: `Period ${i + 1} ends`, type: 'time' },
  ])
  const initial = Object.fromEntries(content.periods.flatMap((p, i) => [[`s${i}`, p.start], [`e${i}`, p.end]]))
  return (
    <FormCard
      fields={fields}
      initial={initial}
      onSave={(v) => {
        const next = content.periods.map((_, i) => ({ start: v[`s${i}`], end: v[`e${i}`] }))
        if (next.some((p, i) => !p.start || !p.end || p.end <= p.start || (i > 0 && p.start < next[i - 1].end)))
          return 'Each period must end after it starts, and not overlap the one before.'
        saveSection('periods', next)
      }}
    />
  )
}

const allFilled = (values) => Object.values(values).every((v) => String(v).trim()) || 'Please fill in every box.'

export function Info() {
  const content = useContent()
  return (
    <FormCard
      fields={[
        { key: 'semester', label: 'Semester' },
        { key: 'session', label: 'Session' },
        { key: 'badge', label: 'Label at the top of each screen' },
        { key: 'courseLine', label: 'Line on the section chooser' },
        { key: 'college', label: 'College name' },
      ]}
      initial={content.info}
      onSave={(v) => {
        if (allFilled(v) !== true) return allFilled(v)
        saveSection('info', v)
      }}
    />
  )
}

const badLink = (value) => value && !webLink(value)

export function Profile() {
  const content = useContent()
  return (
    <>
      <FormCard
        title="About you"
        fields={[
          { key: 'name', label: 'Name' },
          { key: 'role', label: 'Role' },
          { key: 'hometown', label: 'Home town' },
          { key: 'status', label: 'Status line' },
          { key: 'about', label: 'About', type: 'textarea' },
          { key: 'github', label: 'GitHub link', type: 'url' },
          { key: 'email', label: 'Email (empty hides the button)', type: 'email' },
        ]}
        initial={content.profile}
        onSave={(v) => {
          if (!v.name.trim()) return 'Name is needed.'
          if (badLink(v.github)) return 'The link must start with https://'
          saveSection('profile', v)
        }}
      />
      <h2 className="heading">Find me links</h2>
      <ListEditor
        name="link"
        items={content.links}
        row={(l) => ({ icon: 'person', title: l.label, note: l.handle })}
        fields={() => [{ key: 'label', label: 'Site' }, { key: 'handle', label: 'Your name there' }, { key: 'href', label: 'Link', type: 'url' }]}
        required={['label', 'href']}
        check={(l) => badLink(l.href) && 'The link must start with https://'}
        onChange={(next) => saveSection('links', next)}
      />
    </>
  )
}

export function Projects() {
  const content = useContent()
  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <ListEditor
      name="project"
      items={content.projects}
      row={(p) => ({ title: p.name, note: p.site || p.blurb })}
      fields={() => [
        { key: 'name', label: 'Name' },
        { key: 'site', label: 'Website (empty for none)' },
        { key: 'blurb', label: 'Short line' },
        { key: 'kind', label: 'Kind' },
        { key: 'about', label: 'About', type: 'textarea' },
        { key: 'stack', label: 'Built with (comma between)' },
      ]}
      required={['name']}
      toForm={(p) => ({ ...p, stack: (p.stack ?? []).join(', ') })}
      fromForm={(v) => ({
        ...v,
        id: v.id || `${slug(v.name)}-${Date.now().toString(36)}`,
        site: (v.site ?? '').replace(/^https?:\/\//, '').replace(/\/$/, ''),
        stack: (v.stack ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      })}
      onChange={(next) => saveSection('projects', next)}
    />
  )
}

export function Journey() {
  const content = useContent()
  const { journey } = content
  const save = (part) => saveSection('journey', { ...journey, ...part })
  return (
    <>
      <h2 className="heading">Experience</h2>
      <ListEditor
        name="experience"
        items={journey.experience}
        row={(e) => ({ icon: e.icon, title: e.title, note: e.note })}
        fields={() => [{ key: 'title', label: 'Title' }, { key: 'note', label: 'Detail' }]}
        blank={{ icon: 'book' }}
        required={['title']}
        onChange={(experience) => save({ experience })}
      />
      <h2 className="heading">Education</h2>
      <ListEditor
        name="school"
        items={journey.education}
        row={(e) => ({ title: e.title, note: `${e.period} · ${e.place}` })}
        fields={() => [{ key: 'title', label: 'Course' }, { key: 'period', label: 'Years' }, { key: 'place', label: 'Place' }]}
        required={['title']}
        onChange={(education) => save({ education })}
      />
      <FormCard
        title="Also using"
        fields={[{ key: 'skills', label: 'Comma between each', type: 'textarea' }]}
        initial={{ skills: journey.alsoUsing.join(', ') }}
        onSave={(v) => save({ alsoUsing: v.skills.split(',').map((s) => s.trim()).filter(Boolean) })}
      />
    </>
  )
}

const EMPTY = { title: '', message: '', link: '', linkLabel: '' }
const NOTICE_FIELDS = [
  { key: 'title', label: 'Title' },
  { key: 'message', label: 'Message', type: 'textarea' },
  { key: 'link', label: 'Link (optional)', type: 'url' },
  { key: 'linkLabel', label: 'Button text (optional)' },
]

export function Announcement() {
  const [draft, setDraft] = useState(EMPTY)
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState({})
  const link = draft.link.trim()
  const wrongLink = link !== '' && !link.startsWith('https://')
  const ready = draft.title.trim() !== '' && !wrongLink && !busy

  async function send(notice, done) {
    setBusy(true)
    setStatus({})
    try {
      await putFile('notice.json', JSON.stringify(notice, null, 2))
      setStatus({ ok: done })
    } catch (e) {
      setStatus({ error: e.message })
    }
    setBusy(false)
  }
  const notice = () => {
    // A new id makes every phone show it once, even if the text is unchanged.
    const out = { id: String(Date.now()) }
    for (const [key, value] of Object.entries(draft)) if (value.trim()) out[key] = value.trim()
    return out
  }

  return (
    <div className="card form">
      {NOTICE_FIELDS.map((f) => (
        <Field
          key={f.key}
          field={f}
          value={draft[f.key]}
          onChange={(v) => {
            setDraft({ ...draft, [f.key]: v })
            setStatus({})
          }}
        />
      ))}
      {wrongLink && <p className="form__error">The link must start with https://</p>}
      <button className="button button--outline" onClick={() => setPreview(true)} disabled={!ready}>Preview</button>
      <button className="button" disabled={!ready || !getKey()} onClick={() => send(notice(), 'Sent. Students see it when they next open the app.')}>
        {busy ? 'Sending…' : 'Send to students'}
      </button>
      <button className="button button--plain button--danger" disabled={busy || !getKey()} onClick={() => send({}, 'The announcement is removed.')}>
        Remove the current announcement
      </button>
      {!getKey() && <p className="form__status">Add your publishing key on the panel’s first page to send from here.</p>}
      {status.error && <p className="form__error" role="alert">{status.error}</p>}
      {status.ok && <p className="form__status">{status.ok}</p>}
      {preview && <NoticePopup notice={{ ...draft, link: link || null }} onClose={() => setPreview(false)} />}
    </div>
  )
}
