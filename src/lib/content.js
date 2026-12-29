/* What the app shows = the data bundled in the APK, with any section replaced
   by what the developer published (data.json in the update repo). On the
   developer's own phone, unpublished edits (the draft) sit on top. */
import { useSyncExternalStore } from 'react'
import * as R from '../data/routine.js'
import * as H from '../data/holidays.js'
import * as P from '../data/profile.js'
import * as J from '../data/projects.js'
import { CONTENT_URL } from '../config.js'

const CACHE = 'educlock-content'
const DRAFT = 'educlock-draft'

const hhmm = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
const copy = (v) => JSON.parse(JSON.stringify(v))

export const DEFAULTS = copy({
  info: { semester: R.SEMESTER, session: R.SESSION, college: R.COLLEGE, badge: R.BADGE, courseLine: R.COURSE_LINE },
  periods: R.PERIODS.map((p) => ({ start: hhmm(p.start), end: hhmm(p.end) })),
  papers: R.PAPERS.map((p) => ({ ...p, short: R.SHORT_NAME[p.code] ?? p.code })),
  faculty: R.FACULTY,
  routine: R.ROUTINE,
  overrides: [],
  holidays: H.HOLIDAYS,
  profile: {
    name: P.DEV.name, role: P.DEV.role, hometown: P.DEV.hometown, status: P.DEV.status,
    about: P.DEV.about, github: P.DEV.github ?? '', email: P.DEV.email ?? '',
  },
  links: P.LINKS,
  journey: { experience: P.EXPERIENCE, alsoUsing: P.ALSO_USING, education: P.EDUCATION },
  projects: J.PROJECTS.map(({ preview, screens, ...text }) => text),
})

/** The most periods a day can have. */
export const MAX_PERIODS = 12

/* A damaged file must never break the app: a section with the wrong shape is
   dropped and the bundled one is used. */
const list = (v, ok) => Array.isArray(v) && v.every((x) => x && typeof x === 'object' && ok(x))
const str = (...v) => v.every((x) => typeof x === 'string' && x !== '')
const isBlock = (b) =>
  Array.isArray(b.slots) && b.slots.length > 0 && b.slots.every((s) => s >= 1 && s <= MAX_PERIODS) &&
  (b.type === 'break' || (b.type === 'lab' ? list(b.groups, (g) => str(g.group, g.code)) : str(b.code)) && (b.type !== 'tutorial' || str(b.title)))
const VALID = {
  info: (v) => str(v?.semester, v?.session, v?.college, v?.badge, v?.courseLine),
  periods: (v) => list(v, (p) => /^\d\d:\d\d$/.test(p.start) && /^\d\d:\d\d$/.test(p.end)) && v.length >= 1 && v.length <= MAX_PERIODS,
  papers: (v) => list(v, (p) => str(p.code, p.name)),
  faculty: (v) => list(v, (f) => str(f.code, f.name)),
  routine: (v) => Object.keys(DEFAULTS.routine).every((d) => ['A', 'B'].every((s) => list(v?.[d]?.[s], isBlock))),
  overrides: (v) => list(v, (o) => str(o.date, o.section) && (o.cancelled ? o.slot >= 1 : !!o.block && isBlock(o.block))),
  holidays: (v) => list(v, (h) => str(h.from, h.to, h.name)),
  profile: (v) => str(v?.name),
  links: (v) => list(v, (l) => str(l.label, l.href)),
  journey: (v) => list(v?.experience, (e) => str(e.title)) && list(v?.education, (e) => str(e.title)) && Array.isArray(v?.alsoUsing),
  projects: (v) => list(v, (p) => str(p.id, p.name)),
}

export const webLink = (href) => (/^(https:\/\/|mailto:)/.test(href ?? '') ? href : '')

/* A class in a period that no longer exists would have no time, so drop it. */
function fitPeriods(content) {
  const fits = (slots) => slots.every((s) => s <= content.periods.length)
  const routine = Object.fromEntries(
    Object.entries(content.routine).map(([day, { A, B }]) => [day, { A: A.filter((b) => fits(b.slots)), B: B.filter((b) => fits(b.slots)) }])
  )
  const overrides = content.overrides.filter((o) => fits(o.cancelled ? [o.slot] : o.block.slots))
  return { ...content, routine, overrides }
}

function clean(data) {
  const out = {}
  for (const [key, ok] of Object.entries(VALID)) {
    if (data?.[key] !== undefined && ok(data[key])) out[key] = data[key]
  }
  if (typeof data?.updated === 'string') out.updated = data.updated
  return out
}

const load = (key) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? clean(JSON.parse(raw)) : null
  } catch {
    return null
  }
}
const save = (key, value) => {
  try {
    value ? localStorage.setItem(key, JSON.stringify(value)) : localStorage.removeItem(key)
  } catch {
    /* storage full or blocked: the change lasts until the app closes */
  }
}

let published = load(CACHE) ?? {}
let draft = load(DRAFT)
let current = DEFAULTS
let version = 0
const listeners = new Set()

function apply() {
  current = fitPeriods({ ...DEFAULTS, ...(draft ?? published) })
  const links = current.links.map((l) => ({ ...l, href: webLink(l.href) })).filter((l) => l.href)
  const profile = { ...current.profile, github: webLink(current.profile.github), email: current.profile.email || null }
  R.setRoutine(current)
  H.setHolidays(current.holidays)
  P.setProfile({ profile, links, journey: current.journey })
  J.setProjects(current.projects.map((p) => ({ ...p, site: p.site?.replace(/^https?:\/\//, '') })))
  version += 1
  listeners.forEach((fn) => fn())
}
apply()

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Re-renders the caller whenever the content changes. */
export const useContent = () => {
  useSyncExternalStore(subscribe, () => version)
  return current
}

export const hasDraft = () => draft !== null
export const changedSections = () =>
  Object.keys(VALID).filter((k) => draft && JSON.stringify(draft[k] ?? DEFAULTS[k]) !== JSON.stringify(published[k] ?? DEFAULTS[k]))

/** Keep an edit on this phone until it is published. */
export function saveSection(key, value) {
  const next = { ...(draft ?? published), [key]: value }
  const same = (a) => Object.keys(VALID).every((k) => JSON.stringify(next[k] ?? DEFAULTS[k]) === JSON.stringify(a[k] ?? DEFAULTS[k]))
  draft = same(published) ? null : next
  save(DRAFT, draft)
  apply()
}

export function discardDraft() {
  draft = null
  save(DRAFT, null)
  apply()
}

/** What data.json should contain: only the sections that differ from the APK,
 *  without date changes that are already over. */
export function publishable(today = H.isoDate(new Date())) {
  const data = { updated: new Date().toISOString() }
  for (const key of Object.keys(VALID)) {
    let value = current[key]
    if (key === 'overrides') value = value.filter((o) => o.date >= today)
    if (JSON.stringify(value) !== JSON.stringify(DEFAULTS[key])) data[key] = value
  }
  return data
}

export function markPublished(data) {
  published = clean(data)
  draft = null
  save(CACHE, published)
  save(DRAFT, null)
  apply()
}

/* GitHub serves a cached copy for a few minutes, so an older file must not
   undo a newer one. */
const SETTLE = 10 * 60 * 1000

/** Fetch the published content. Offline or any error keeps what we have. */
export async function refreshContent() {
  try {
    const res = await fetch(CONTENT_URL, { cache: 'no-store' })
    let next
    if (res.ok) next = clean(await res.json())
    else if (res.status === 404 && Date.now() - Date.parse(published.updated ?? 0) > SETTLE) next = {}
    else return
    if (published.updated && next.updated && next.updated < published.updated) return
    if (JSON.stringify(next) === JSON.stringify(published)) return
    published = next
    save(CACHE, published)
    apply()
  } catch {
    /* offline */
  }
}
