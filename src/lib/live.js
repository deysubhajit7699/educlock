import { DAYS, PERIODS } from '../data/routine.js'
import { holidayOn, isoDate } from '../data/holidays.js'
import { blocksOn } from './routine.js'

/** A block with its times worked out. */
function stamp(block, day) {
  const first = PERIODS[block.slots[0] - 1]
  const last = PERIODS[block.slots[block.slots.length - 1] - 1]
  return {
    ...block,
    day,
    start: first.start,
    end: last.end,
    label: `${first.label.split(' – ')[0]} – ${last.label.split(' – ')[1]}`,
  }
}

const timetable = (section, day, date) =>
  blocksOn(day.key, section, isoDate(date))
    .filter((b) => !b.cancelled)
    .map((b) => stamp(b, day))

export function minutesOf(date) {
  return date.getHours() * 60 + date.getMinutes()
}

/**
 * The next real class, walked forward over actual dates rather than the
 * weekly template — so weekends and holidays are skipped instead of being
 * announced as the next thing up. Looks a month ahead, which comfortably
 * clears the longest break on the calendar (Durga Puja, 12 days).
 */
function nextOccurrence(section, now) {
  const mins = minutesOf(now)
  for (let ahead = 0; ahead < 31; ahead += 1) {
    const date = new Date(now)
    date.setDate(date.getDate() + ahead)
    date.setHours(0, 0, 0, 0)

    const day = DAYS.find((d) => d.jsDay === date.getDay())
    if (!day || holidayOn(date)) continue

    for (const block of timetable(section, day, date)) {
      if (block.type === 'break') continue
      if (ahead === 0 && mins >= block.start) continue
      return { ...block, date, daysAhead: ahead }
    }
  }
  return null
}

/**
 * Where the section is right now: the running block (if any), what comes next,
 * and how far through the running block we are.
 */
export function liveStatus(section, now) {
  const jsDay = now.getDay()
  const today = DAYS.find((d) => d.jsDay === jsDay)
  const mins = minutesOf(now)

  // A holiday outranks the timetable: the template still says there are
  // classes today, but the college is shut.
  const holiday = holidayOn(now)

  const current =
    !holiday &&
    today &&
    timetable(section, today, now).find((o) => mins >= o.start && mins < o.end)

  const next = nextOccurrence(section, now)

  const progress = current ? (mins - current.start) / (current.end - current.start) : 0
  const remaining = current ? current.end - mins : 0

  return {
    today,
    holiday,
    isWeekend: !today,
    current: current || null,
    next: next || null,
    progress: Math.min(1, Math.max(0, progress)),
    remaining,
    dayOver: Boolean(today) && !holiday && mins >= PERIODS[PERIODS.length - 1].end,
    beforeStart: Boolean(today) && !holiday && mins < PERIODS[0].start,
  }
}

export function fmtClock(date) {
  return date
    .toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    .toUpperCase()
}
