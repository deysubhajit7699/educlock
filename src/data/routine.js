/**
 * Source of truth — transcribed exactly from the routine sheet issued by the
 * Dept. of Computer Application, Dr. B.C. Roy Academy of Professional Courses.
 * Academic Session: July – Dec, 2026 · BCA 1st Semester.
 *
 * Nothing here is re-arranged or "improved" — only structured.
 *
 * Changes since the sheet, as confirmed by the developer:
 *  - the last period runs 2.10 – 3.00
 *  - Prof. Jayanta Ghosh (JG) replaces Prof. Chiranjib Rudra (CR) for IKS
 */

export let COLLEGE = 'Dr. B.C. Roy Academy of Professional Courses'
export const COURSE = 'BCA'
export const DEPARTMENT = 'Computer Application'
export let SEMESTER = '1st Semester'
export let SESSION = 'July – Dec, 2026'

/** Six periods a day. `start`/`end` are minutes from midnight, for live tracking. */
export let PERIODS = [
  { id: 1, label: '10.00 – 10.50', short: '10:00', start: 600, end: 650 },
  { id: 2, label: '10.50 – 11.40', short: '10:50', start: 650, end: 700 },
  { id: 3, label: '11.40 – 12.30', short: '11:40', start: 700, end: 750 },
  { id: 4, label: '12.30 – 1.20', short: '12:30', start: 750, end: 800 },
  { id: 5, label: '1.20 – 2.10', short: '1:20', start: 800, end: 850 },
  { id: 6, label: '2.10 – 3.00', short: '2:10', start: 850, end: 900 },
]

export const DAYS = [
  { key: 'MON', name: 'Monday', short: 'Mon', jsDay: 1, breakLetter: 'B' },
  { key: 'TUE', name: 'Tuesday', short: 'Tue', jsDay: 2, breakLetter: 'R' },
  { key: 'WED', name: 'Wednesday', short: 'Wed', jsDay: 3, breakLetter: 'E' },
  { key: 'THU', name: 'Thursday', short: 'Thu', jsDay: 4, breakLetter: 'A' },
  { key: 'FRI', name: 'Friday', short: 'Fri', jsDay: 5, breakLetter: 'K' },
]

/** Paper code → paper name (from the syllabus table on the sheet). */
export let PAPERS = [
  { code: 'CC-101', name: 'IT Service Management', kind: 'core' },
  { code: 'CC-102', name: 'Computer Architecture', kind: 'core' },
  { code: 'CC-192', name: 'Computer Architecture Lab', kind: 'lab' },
  { code: 'SEC-101', name: 'Prob Solving Techniques', kind: 'core' },
  { code: 'SEC-191', name: 'Prob Solving Techniques Lab', kind: 'lab' },
  { code: 'AEC-101', name: 'General English I', kind: 'ability' },
  { code: 'MDE-101', name: 'IKS', kind: 'multi' },
  { code: 'VAC-101', name: 'Environmental Science & Sustainability', kind: 'value' },
]

export let PAPER_NAME = Object.fromEntries(PAPERS.map((p) => [p.code, p.name]))

/** Faculty code → full name (from the faculty legend on the sheet). */
export let FACULTY = [
  { code: 'RG', name: 'Dr. Rita Ganguly' },
  { code: 'SCN', name: 'Prof. Subha Chandra Nath' },
  { code: 'AN', name: 'Dr. Amartya Neogi' },
  { code: 'RKR', name: 'Dr. Ramkrishna Rakshit' },
  { code: 'TH', name: 'Dr. Tanmoy Halder' },
  { code: 'PR', name: 'Prof. Purnendu Ruj' },
  { code: 'UD', name: 'Prof. Uttam De' },
  { code: 'BS', name: 'Prof. Biswajit Sen' },
  { code: 'SDR', name: 'Prof. Subhasish Debroy' },
  { code: 'PS', name: 'Prof. Pratap Sharma' },
  { code: 'SP', name: 'Prof. Soumya Pal' },
  { code: 'KG', name: 'Prof. Koushik Ghosh' },
  { code: 'DS', name: 'Prof. Deepanjan Sen' },
  { code: 'AMI', name: 'Prof. Abhisek Misra' },
  { code: 'SG', name: 'Prof. Souvik Ganguly' },
  { code: 'AS', name: 'Prof. Ananya Sarkar' },
  { code: 'NR', name: 'Dr. Nirupam Roy' },
  { code: 'ANB', name: 'Dr. Anita Nandi Barman' },
  { code: 'CC', name: 'Dr. Chirashree Chakraborty' },
  { code: 'SMD', name: 'Prof. Somashree Mondal' },
  { code: 'USR', name: 'Prof. Ujjaini Sinha Roy' },
  { code: 'ARK', name: 'Prof. Ashim Rakshit' },
  { code: 'PG', name: 'Prof. Puja Ghosh' },
  { code: 'JG', name: 'Prof. Jayanta Ghosh' },
  { code: 'MK', name: 'Mr. Manas Khan' },
  { code: 'SM', name: 'Ms. Sunanda Mukhuty' },
  { code: 'RD', name: 'Ms. Rituparna Das' },
  { code: 'RA', name: 'Ms. Riya Aditya' },
  { code: 'TM', name: 'Mr. Tapan Mondal' },
  { code: 'SC', name: 'Mr. Shirshak Chatterjee' },
  { code: 'NTA', name: 'New TA' },
]

export let FACULTY_NAME = Object.fromEntries(FACULTY.map((f) => [f.code, f.name]))

/* Shorthands used while transcribing the grid below. */
const cls = (slots, code, faculty) => ({ type: 'class', slots, code, faculty })
const tut = (slots, title, faculty) => ({ type: 'tutorial', slots, code: 'Tutorial', title, faculty })
const lab = (slots, groups) => ({ type: 'lab', slots, groups })
const brk = { type: 'break', slots: [5] }

/**
 * Grid, day → section → blocks. `slots` are period ids (a 2-slot block is a
 * merged cell on the original sheet). Lab blocks run two groups in parallel.
 */
export let ROUTINE = {
  MON: {
    A: [
      lab([1, 2], [
        { code: 'CC-192', group: 'Gr. 1', faculty: 'RKR', room: 'U308', assist: 'TM' },
        { code: 'SEC-191', group: 'Gr. 2', faculty: 'PR', room: 'AB208', assist: 'MK' },
      ]),
      cls([3], 'AEC-101', 'USR'),
      cls([4], 'SEC-101', 'PR'),
      brk,
      cls([6], 'CC-101', 'AN'),
    ],
    B: [
      cls([1], 'AEC-101', 'USR'),
      cls([2], 'CC-101', 'AMI'),
      cls([3], 'MDE-101', 'JG'),
      cls([4], 'CC-102', 'KG'),
      brk,
      cls([6], 'SEC-101', 'PR'),
    ],
  },
  TUE: {
    A: [
      cls([1], 'CC-102', 'RKR'),
      cls([2], 'VAC-101', 'DS'),
      lab([3, 4], [
        { code: 'CC-192', group: 'Gr. 2', faculty: 'RKR', room: 'U308', assist: 'SM' },
        { code: 'SEC-191', group: 'Gr. 1', faculty: 'PR', room: 'AB208', assist: 'RA' },
      ]),
      brk,
      cls([6], 'SEC-101', 'PR'),
    ],
    B: [
      lab([1, 2], [
        { code: 'CC-192', group: 'Gr. 2', faculty: 'KG', room: 'U308', assist: 'SM' },
        { code: 'SEC-191', group: 'Gr. 1', faculty: 'SDR', room: 'AB208', assist: 'RD' },
      ]),
      cls([3], 'CC-101', 'AMI'),
      cls([4], 'VAC-101', 'DS'),
      brk,
      tut([6], 'Comp. Arch.', 'KG'),
    ],
  },
  WED: {
    A: [
      cls([1], 'CC-102', 'RKR'),
      cls([2], 'AEC-101', 'USR'),
      lab([3, 4], [
        { code: 'CC-192', group: 'Gr. 1', faculty: 'RKR', room: 'U308', assist: 'SM' },
        { code: 'SEC-191', group: 'Gr. 2', faculty: 'PR', room: 'AB208', assist: 'MK' },
      ]),
      brk,
      tut([6], 'C prog.', 'PR'),
    ],
    B: [
      lab([1, 2], [
        { code: 'CC-192', group: 'Gr. 1', faculty: 'KG', room: 'U308', assist: 'TM' },
        { code: 'SEC-191', group: 'Gr. 2', faculty: 'SDR', room: 'AB208', assist: 'RD' },
      ]),
      cls([3], 'VAC-101', 'DS'),
      cls([4], 'CC-102', 'KG'),
      brk,
      cls([6], 'AEC-101', 'USR'),
    ],
  },
  THU: {
    A: [
      lab([1, 2], [
        { code: 'CC-192', group: 'Gr. 2', faculty: 'RKR', room: 'U308', assist: 'SM' },
        { code: 'SEC-191', group: 'Gr. 1', faculty: 'PR', room: 'AB208', assist: 'RA' },
      ]),
      cls([3], 'MDE-101', 'USR'),
      cls([4], 'CC-102', 'RKR'),
      brk,
      cls([6], 'CC-101', 'AN'),
    ],
    B: [
      cls([1], 'CC-102', 'KG'),
      cls([2], 'MDE-101', 'JG'),
      lab([3, 4], [
        { code: 'CC-192', group: 'Gr. 2', faculty: 'KG', room: 'U308', assist: 'TM' },
        { code: 'SEC-191', group: 'Gr. 1', faculty: 'SDR', room: 'AB208', assist: 'RD' },
      ]),
      brk,
      cls([6], 'SEC-101', 'PR'),
    ],
  },
  FRI: {
    A: [
      cls([1], 'CC-101', 'AN'),
      cls([2], 'MDE-101', 'USR'),
      cls([3], 'SEC-101', 'PR'),
      cls([4], 'VAC-101', 'DS'),
      brk,
      tut([6], 'Comp. Arch.', 'RKR'),
    ],
    B: [
      cls([1], 'SEC-101', 'PR'),
      cls([2], 'CC-101', 'AMI'),
      lab([3, 4], [
        { code: 'CC-192', group: 'Gr. 1', faculty: 'KG', room: 'U308', assist: 'TM' },
        { code: 'SEC-191', group: 'Gr. 2', faculty: 'SDR', room: 'AB208', assist: 'RD' },
      ]),
      brk,
      tut([6], 'C prog.', 'PR'),
    ],
  },
}

/** Short names for the week grid, where a full name cannot fit. */
export let SHORT_NAME = {
  'CC-101': 'ITSM',
  'CC-102': 'CA',
  'CC-192': 'CA Lab',
  'SEC-101': 'PST',
  'SEC-191': 'PST Lab',
  'AEC-101': 'ENG',
  'MDE-101': 'IKS',
  'VAC-101': 'EVS',
}

/** One-off changes for a date: { date, section, slot, cancelled } or { date, section, slot, block }. */
export let OVERRIDES = []

export let BADGE = 'BCA · Sem 1'
export let COURSE_LINE = 'BCA · 1st Semester'

const clock = (mins, sep) => `${((Math.floor(mins / 60) + 11) % 12) + 1}${sep}${String(mins % 60).padStart(2, '0')}`
const minutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))

/** Replace the bundled data with what lib/content.js worked out. */
export function setRoutine({ info, periods, papers, faculty, routine, overrides }) {
  COLLEGE = info.college
  SEMESTER = info.semester
  SESSION = info.session
  BADGE = info.badge
  COURSE_LINE = info.courseLine
  PERIODS = periods.map((p, i) => {
    const start = minutes(p.start)
    const end = minutes(p.end)
    return { id: i + 1, label: `${clock(start, '.')} – ${clock(end, '.')}`, short: clock(start, ':'), start, end }
  })
  PAPERS = papers
  PAPER_NAME = Object.fromEntries(papers.map((p) => [p.code, p.name]))
  SHORT_NAME = Object.fromEntries(papers.map((p) => [p.code, p.short || p.code]))
  FACULTY = faculty
  FACULTY_NAME = Object.fromEntries(faculty.map((f) => [f.code, f.name]))
  ROUTINE = routine
  OVERRIDES = overrides
}
