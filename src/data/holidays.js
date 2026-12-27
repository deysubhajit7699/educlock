/* =========================================================
   Holiday list of 2026 — transcribed verbatim from notice
   No: BCR/PR/23.1/2025, dated 11-12-2025, signed by the Principal.

   `from`/`to` are inclusive local dates. Single-day holidays repeat
   the same date. Saturdays are listed even though they count as
   0 working days on the sheet: the routine only runs Mon–Fri, but
   the occasion is still worth naming if someone looks that day up.
   ========================================================= */

export const HOLIDAY_SOURCE = 'BCR/PR/23.1/2025 · 11 Dec 2025'

export let HOLIDAYS = [
  { from: '2026-01-12', to: '2026-01-12', name: 'Birth of Swami Vivekananda' },
  { from: '2026-01-22', to: '2026-01-22', name: 'Day before Saraswati Puja' },
  { from: '2026-01-23', to: '2026-01-23', name: 'Birth of Netaji & Saraswati Puja' },
  { from: '2026-01-26', to: '2026-01-26', name: 'Republic Day' },
  { from: '2026-02-04', to: '2026-02-04', name: 'Shab-e-Barat' },
  { from: '2026-03-03', to: '2026-03-03', name: 'Doljatra' },
  { from: '2026-03-04', to: '2026-03-04', name: 'Day after Doljatra' },
  { from: '2026-03-17', to: '2026-03-17', name: 'Birthday of Shri Harichand Thakur' },
  { from: '2026-03-20', to: '2026-03-20', name: 'Day before Id-Ul-Fitr' },
  { from: '2026-03-21', to: '2026-03-21', name: 'Id-Ul-Fitr' },
  { from: '2026-03-26', to: '2026-03-26', name: 'Ram Navami' },
  { from: '2026-03-31', to: '2026-03-31', name: 'Mahavir Jayanti' },
  { from: '2026-04-03', to: '2026-04-03', name: 'Good Friday' },
  { from: '2026-04-14', to: '2026-04-14', name: 'Ambedkar Birthday' },
  { from: '2026-04-15', to: '2026-04-15', name: 'Bengali New Year' },
  { from: '2026-05-01', to: '2026-05-01', name: 'May Day & Buddha Purnima' },
  { from: '2026-05-09', to: '2026-05-09', name: 'Birth of Rabindranath Tagore' },
  { from: '2026-05-26', to: '2026-05-26', name: 'Day before Bakrid (Eid-ud-Zoha)' },
  { from: '2026-05-27', to: '2026-05-27', name: 'Bakrid (Eid-ud-Zoha)' },
  { from: '2026-06-26', to: '2026-06-26', name: 'Muharram' },
  { from: '2026-07-16', to: '2026-07-16', name: 'Rathayatra' },
  { from: '2026-08-15', to: '2026-08-15', name: 'Independence Day' },
  { from: '2026-08-26', to: '2026-08-26', name: 'Fateha — Dwaz — Daham' },
  { from: '2026-08-28', to: '2026-08-28', name: 'Rakhi Bandhan' },
  { from: '2026-09-04', to: '2026-09-04', name: 'Janmastami' },
  { from: '2026-09-17', to: '2026-09-17', name: 'Viswakarma Puja' },
  { from: '2026-10-02', to: '2026-10-02', name: 'Birthday of Gandhiji' },
  { from: '2026-10-10', to: '2026-10-10', name: 'Mahalaya' },
  { from: '2026-10-15', to: '2026-10-26', name: 'Durgapuja & Laxmi Puja' },
  {
    from: '2026-11-09',
    to: '2026-11-13',
    name: 'Kali Puja & Bhatridwitiya',
    note: 'One Saturday will remain open in lieu of 13 November 2026.',
  },
  { from: '2026-11-16', to: '2026-11-16', name: 'Day after Chhath Puja' },
  { from: '2026-11-24', to: '2026-11-24', name: "Guru Nanak's Birthday" },
  { from: '2026-12-25', to: '2026-12-25', name: 'Christmas Day' },
]

/** Local YYYY-MM-DD. Deliberately not toISOString(), which shifts to UTC
 *  and would report the wrong day for anyone east of Greenwich. */
export function isoDate(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

/** The holiday covering `date`, or null. ISO strings compare correctly. */
export function holidayOn(date) {
  const iso = typeof date === 'string' ? date : isoDate(date)
  return HOLIDAYS.find((h) => iso >= h.from && iso <= h.to) ?? null
}

/** How many days long a holiday block is, and which day of it `iso` is. */
export function holidaySpan(holiday, iso) {
  const day = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000)
  return { total: day(holiday.from, holiday.to) + 1, index: day(holiday.from, iso) + 1 }
}

/** Monday of the working week `now` belongs to. Weekends roll forward,
 *  since nobody looking at a routine on Sunday means last week. */
export function mondayOf(now) {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  const g = d.getDay()
  d.setDate(d.getDate() + (g === 0 ? 1 : g === 6 ? 2 : 1 - g))
  return d
}

/** { MON: '2026-08-24', TUE: … } for the working week around `now`. */
export function weekDates(now) {
  const mon = mondayOf(now)
  const out = {}
  ;['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((key, i) => {
    const d = new Date(mon)
    d.setDate(mon.getDate() + i)
    out[key] = isoDate(d)
  })
  return out
}

/** Next holiday strictly after `date`, for the "coming up" line. */
export function nextHoliday(date) {
  const iso = isoDate(date)
  return HOLIDAYS.find((h) => h.to > iso) ?? null
}

export function setHolidays(list) {
  HOLIDAYS = [...list].sort((a, b) => a.from.localeCompare(b.from))
}
