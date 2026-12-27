import { DAYS, FACULTY, FACULTY_NAME, OVERRIDES, PAPER_NAME, PERIODS, ROUTINE, SHORT_NAME } from '../data/routine.js'

const period = (id) => PERIODS[id - 1]

export const firstSlot = (block) => period(block.slots[0])
export const lastSlot = (block) => period(block.slots[block.slots.length - 1])

/** '10:00' style, 12-hour, matching the printed sheet. */
export const fmtMin = (mins) => `${((Math.floor(mins / 60) + 11) % 12) + 1}:${String(mins % 60).padStart(2, '0')}`

export const startOf = (block) => fmtMin(firstSlot(block).start)
export const endOf = (block) => fmtMin(lastSlot(block).end)
export const rangeOf = (block) => `${startOf(block)} – ${endOf(block)}`
export const minutesLong = (block) => lastSlot(block).end - firstSlot(block).start

export const facultyName = (code) => FACULTY_NAME[code] ?? code

export const labName = (code) => SHORT_NAME[code] ?? PAPER_NAME[code] ?? code

/** One description of a block, whatever its type. */
export function describe(block) {
  if (block.type === 'lab') {
    return {
      code: 'Lab',
      kind: 'Lab',
      title: 'Practical lab',
      who: block.groups.map((g) => `${g.group} ${labName(g.code)} · ${g.room}`).join('  |  '),
    }
  }
  if (block.type === 'tutorial') {
    return { code: 'Tutorial', kind: 'Tutorial', title: block.title, who: facultyName(block.faculty) }
  }
  return {
    code: block.code,
    kind: 'Lecture',
    title: PAPER_NAME[block.code] ?? block.code,
    who: facultyName(block.faculty),
  }
}

/** Compact label for the week grid. */
export function gridLabel(block) {
  if (block.type === 'lab') {
    return { top: 'LAB', lines: block.groups.map((g) => `${g.group.replace('Gr. ', '')} · ${(SHORT_NAME[g.code] ?? g.code).replace(' Lab', '')}`) }
  }
  if (block.type === 'tutorial') {
    return { top: 'TUT', lines: [block.title.startsWith('Comp') ? 'CA' : block.title.split(' ')[0].slice(0, 5)] }
  }
  return { top: SHORT_NAME[block.code] ?? block.code, lines: [block.faculty] }
}

export const classesOn = (dayKey, section) => ROUTINE[dayKey][section].filter((b) => b.type !== 'break')

export const dayForDate = (date) => DAYS.find((d) => d.jsDay === date.getDay()) ?? null

/** A date's timetable (breaks included): the weekly one plus that day's changes.
 *  Changed blocks carry `changed`, cancelled ones `cancelled`. */
export function blocksOn(dayKey, section, date) {
  let blocks = ROUTINE[dayKey][section]
  for (const o of OVERRIDES) {
    if (o.date !== date || o.section !== section) continue
    blocks = o.cancelled
      ? blocks.map((b) => (b.slots.includes(o.slot) ? { ...b, cancelled: true } : b))
      : [...blocks.filter((b) => !b.slots.some((s) => o.block.slots.includes(s))), { ...o.block, changed: true }]
  }
  return [...blocks].sort((a, b) => a.slots[0] - b.slots[0])
}

/** Periods per week that one student sits, per paper. Lab groups swap
 *  subjects through the week, so count a single group (Gr. 1). */
export function paperLoad(section) {
  const load = {}
  for (const day of DAYS) {
    for (const block of ROUTINE[day.key][section]) {
      if (block.type === 'class') load[block.code] = (load[block.code] ?? 0) + block.slots.length
      if (block.type === 'lab') {
        const mine = block.groups.find((g) => g.group === 'Gr. 1')
        if (mine) load[mine.code] = (load[mine.code] ?? 0) + block.slots.length
      }
    }
  }
  return load
}

/** Teachers and lab assistants of one section, in the sheet's legend order. */
export function sectionFaculty(section) {
  const codes = new Set()
  for (const day of DAYS) {
    for (const block of ROUTINE[day.key][section]) {
      if (block.faculty) codes.add(block.faculty)
      block.groups?.forEach((g) => codes.add(g.faculty).add(g.assist))
    }
  }
  return FACULTY.filter((f) => codes.has(f.code))
}

/** Every class one person takes or assists in a section. */
export function classesBy(code, section) {
  const out = []
  for (const day of DAYS) {
    for (const block of classesOn(day.key, section)) {
      if (block.type === 'lab') {
        const g = block.groups.find((x) => x.faculty === code || x.assist === code)
        if (g) out.push({ day, block, title: `${labName(g.code)} · ${g.group}` })
      } else if (block.faculty === code) {
        out.push({ day, block, title: describe(block).title })
      }
    }
  }
  return out
}
