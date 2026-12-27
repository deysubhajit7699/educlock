import { useState } from 'react'
import { DAYS, FACULTY, PAPERS, PERIODS } from '../../data/routine.js'
import { isoDate, holidayOn } from '../../data/holidays.js'
import { blocksOn, dayForDate, describe } from '../../lib/routine.js'
import { saveSection, useContent } from '../../lib/content.js'
import { FormSheet } from '../../components/form.jsx'
import { ListRow, Segmented } from '../../components/ui.jsx'

const paperOptions = () => PAPERS.map((p) => [p.code, `${p.code} · ${p.name}`])
const teacherOptions = () => FACULTY.map((f) => [f.code, `${f.name} (${f.code})`])
const span = (slot, n) => Array.from({ length: n }, (_, i) => slot + i)
const covered = (change) => (change.cancelled ? [change.slot] : change.block.slots)
const overlap = (a, b) => a.some((s) => b.includes(s))

function toValues(block) {
  const paper = PAPERS[0]?.code ?? ''
  const teacher = FACULTY[0]?.code ?? ''
  const groups = block?.groups ?? []
  const group = (n) => ({
    [`g${n}code`]: groups[n - 1]?.code ?? paper,
    [`g${n}faculty`]: groups[n - 1]?.faculty ?? teacher,
    [`g${n}assist`]: groups[n - 1]?.assist ?? teacher,
    [`g${n}room`]: groups[n - 1]?.room ?? '',
  })
  return {
    type: block ? (block.cancelled ? 'cancelled' : block.type) : 'free',
    span: String(block?.slots.length ?? 1),
    code: block?.type === 'class' ? block.code : paper,
    faculty: block?.faculty ?? teacher,
    title: block?.title ?? '',
    ...group(1),
    ...group(2),
  }
}

function toBlock(v, slot) {
  const slots = span(slot, slot === PERIODS.length ? 1 : Number(v.span))
  if (v.type === 'break') return { type: 'break', slots }
  if (v.type === 'class') return { type: 'class', slots, code: v.code, faculty: v.faculty }
  if (v.type === 'tutorial') return { type: 'tutorial', slots, code: 'Tutorial', title: v.title.trim(), faculty: v.faculty }
  const group = (n) => ({
    code: v[`g${n}code`],
    group: `Gr. ${n}`,
    faculty: v[`g${n}faculty`],
    room: v[`g${n}room`].trim(),
    assist: v[`g${n}assist`],
  })
  return { type: 'lab', slots, groups: [group(1), group(2)] }
}

const fieldsFor = (slot, types) => (v) => {
  const out = [{ key: 'type', label: 'What happens', type: 'select', options: types }]
  if (v.type === 'free' || v.type === 'cancelled') return out
  if (slot < PERIODS.length) out.push({ key: 'span', label: 'Length', type: 'select', options: [['1', '1 period'], ['2', '2 periods']] })
  const teacher = (key, label) => ({ key, label, type: 'select', options: teacherOptions() })
  if (v.type === 'class') out.push({ key: 'code', label: 'Paper', type: 'select', options: paperOptions() }, teacher('faculty', 'Teacher'))
  if (v.type === 'tutorial') out.push({ key: 'title', label: 'Tutorial name' }, teacher('faculty', 'Teacher'))
  if (v.type === 'lab') {
    for (const n of [1, 2]) {
      out.push(
        { key: `g${n}code`, label: `Group ${n} paper`, type: 'select', options: paperOptions() },
        teacher(`g${n}faculty`, `Group ${n} teacher`),
        teacher(`g${n}assist`, `Group ${n} assistant`),
        { key: `g${n}room`, label: `Group ${n} room` }
      )
    }
  }
  return out
}

/** The six periods of a day, one row per block. */
function Periods({ blocks, onPick }) {
  return (
    <div className="card list">
      {PERIODS.map((p) => {
        const block = blocks.find((b) => b.slots.includes(p.id))
        if (block && block.slots[0] !== p.id) return null // covered by the row above
        const info = block && block.type !== 'break' ? describe(block) : null
        const flag = block?.cancelled ? 'Cancelled · ' : block?.changed ? 'Changed · ' : ''
        const long = block?.slots.length > 1 ? ` · ${block.slots.length} periods` : ''
        return (
          <ListRow
            key={p.id}
            badge={p.short}
            title={info ? info.title : block ? 'Break' : 'Free'}
            note={`${flag}${info ? info.who : p.label}${long}`}
            onClick={() => onPick(p.id, block)}
          />
        )
      })}
    </div>
  )
}

const TYPES = [['class', 'Lecture'], ['lab', 'Practical lab'], ['tutorial', 'Tutorial'], ['break', 'Break']]
const SECTIONS = [['A', 'Section A'], ['B', 'Section B']]

/** The timetable that repeats every week. */
export function WeeklyEditor() {
  const content = useContent()
  const [section, setSection] = useState('A')
  const [day, setDay] = useState('MON')
  const [editing, setEditing] = useState(null)
  const blocks = content.routine[day][section]

  const save = (values) => {
    if (values.type === 'tutorial' && !values.title.trim()) return 'Tutorial name is needed.'
    const free = values.type === 'free'
    const block = free ? null : toBlock(values, editing.slot)
    const taken = block ? block.slots : [editing.slot]
    const rest = blocks.filter((b) => !overlap(b.slots, taken))
    const next = block ? [...rest, block].sort((a, b) => a.slots[0] - b.slots[0]) : rest
    saveSection('routine', { ...content.routine, [day]: { ...content.routine[day], [section]: next } })
  }

  return (
    <>
      <Segmented label="Section" value={section} onChange={setSection} options={SECTIONS} />
      <Segmented label="Day" value={day} onChange={setDay} options={DAYS.map((d) => [d.key, d.short])} />
      <Periods blocks={blocks} onPick={(slot, block) => setEditing({ slot, block })} />
      <p className="hint">Changes here repeat every week. Tap a period to change it.</p>
      {editing && (
        <FormSheet
          title={`${DAYS.find((d) => d.key === day).name} · ${PERIODS[editing.slot - 1].label}`}
          fields={fieldsFor(editing.slot, [...TYPES, ['free', 'Free period']])}
          initial={toValues(editing.block)}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

/** Today, or the next college day if today is a weekend. */
function firstDate() {
  const d = new Date()
  while (!dayForDate(d)) d.setDate(d.getDate() + 1)
  return isoDate(d)
}

/** One-off changes: another teacher or paper, or a cancelled class, on a date. */
export function DateEditor() {
  const content = useContent()
  const [date, setDate] = useState(firstDate)
  const [section, setSection] = useState('A')
  const [editing, setEditing] = useState(null)
  const parsed = new Date(`${date}T00:00:00`)
  const day = dayForDate(parsed)
  const holiday = date && holidayOn(date)
  const today = isoDate(new Date())
  const upcoming = content.overrides.filter((o) => o.date >= today).sort((a, b) => a.date.localeCompare(b.date))

  const here = (o) => o.date === date && o.section === section
  const without = (slots) => content.overrides.filter((o) => !(here(o) && overlap(covered(o), slots)))
  const usual = (slot) => content.routine[day.key][section].find((b) => b.slots.includes(slot))
  const changeAt = (slot) => content.overrides.find((o) => here(o) && covered(o).includes(slot))

  const save = (values) => {
    if (values.type === 'tutorial' && !values.title.trim()) return 'Tutorial name is needed.'
    const { slot } = editing
    if (values.type === 'cancelled') {
      const base = usual(slot)
      const rest = without(editing.block.slots)
      saveSection('overrides', base ? [...rest, { date, section, slot: base.slots[0], cancelled: true }] : rest)
      return
    }
    const block = toBlock(values, slot)
    const rest = without(block.slots)
    const same = JSON.stringify(block) === JSON.stringify(usual(slot))
    saveSection('overrides', same ? rest : [...rest, { date, section, slot, block }])
  }

  return (
    <>
      <div className="card form">
        <label>
          Date
          <input type="date" value={date} min={today} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </label>
        <Segmented label="Section" value={section} onChange={setSection} options={SECTIONS} />
      </div>
      {!day ? (
        <p className="empty">That is a weekend. Pick a Monday to Friday.</p>
      ) : (
        <>
          {holiday && <p className="form__error">{holiday.name} is a holiday, so no classes are shown that day.</p>}
          <Periods blocks={blocksOn(day.key, section, date)} onPick={(slot, block) => setEditing({ slot, block })} />
          <p className="hint">Changes here are for this date only.</p>
        </>
      )}
      {upcoming.length > 0 && (
        <>
          <h2 className="heading">Coming changes</h2>
          <div className="card list">
            {upcoming.map((o) => (
              <ListRow
                key={`${o.date}-${o.section}-${covered(o)[0]}`}
                badge={o.section}
                title={new Date(`${o.date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                note={`${PERIODS[covered(o)[0] - 1].short} · ${o.cancelled ? 'Cancelled' : o.block.type === 'break' ? 'Break' : describe(o.block).title}`}
                onClick={() => {
                  setDate(o.date)
                  setSection(o.section)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            ))}
          </div>
        </>
      )}
      {editing && day && (
        <FormSheet
          title={`${PERIODS[editing.slot - 1].label}`}
          fields={fieldsFor(editing.slot, editing.block ? [...TYPES, ['cancelled', 'Cancel this class']] : TYPES)}
          initial={{ ...toValues(editing.block), ...(editing.block ? null : { type: 'class' }) }}
          onSave={save}
          onDelete={changeAt(editing.slot) ? () => saveSection('overrides', without(covered(changeAt(editing.slot)))) : null}
          deleteLabel="Back to the usual class"
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}
