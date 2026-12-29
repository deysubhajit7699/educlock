import { useRef } from 'react'
import { DAYS, PERIODS } from '../data/routine.js'
import { holidayOn, isoDate, weekDates } from '../data/holidays.js'
import { liveStatus } from '../lib/live.js'
import { blocksOn, gridLabel } from '../lib/routine.js'
import { haptic } from '../lib/haptics.js'
import { ClassRow, Segmented, Title, TopBar } from '../components/ui.jsx'

const asDate = (iso) => new Date(`${iso}T00:00:00`)
const fmt = (d, opts) => d.toLocaleDateString('en-GB', opts)

function weekLabel(dates) {
  const a = asDate(dates.MON)
  const b = asDate(dates.FRI)
  const start = a.getMonth() === b.getMonth() ? a.getDate() : fmt(a, { day: 'numeric', month: 'long' })
  return `${start} – ${fmt(b, { day: 'numeric', month: 'long' })}`
}

function Grid({ section, dates, onOpen }) {
  return (
    <>
      <div className="card grid" style={{ gridTemplateRows: `26px repeat(${PERIODS.length}, 64px)` }}>
        {DAYS.map((d, col) => (
          <b key={d.key} className="grid__day" style={{ gridColumn: col + 2, gridRow: 1 }}>
            {d.key}
          </b>
        ))}
        {PERIODS.map((p, row) => (
          <span key={p.id} className="grid__time" style={{ gridColumn: 1, gridRow: row + 2 }}>
            {p.short}
          </span>
        ))}
        {DAYS.map((d, col) => {
          const holiday = holidayOn(dates[d.key])
          if (holiday) {
            return (
              <div key={d.key} className="cell cell--holiday" title={holiday.name} style={{ gridColumn: col + 2, gridRow: '2 / -1' }}>
                <span>Holiday</span>
              </div>
            )
          }
          return blocksOn(d.key, section, dates[d.key]).map((b) => {
            const style = { gridColumn: col + 2, gridRow: `${b.slots[0] + 1} / span ${b.slots.length}` }
            if (b.type === 'break') {
              return (
                <div key={`${d.key}-break`} className="cell cell--break" style={style}>
                  {d.breakLetter}
                </div>
              )
            }
            const label = gridLabel(b)
            return (
              <button key={`${d.key}-${b.slots[0]}`} className={`cell ${b.cancelled ? 'cell--off' : ''} ${b.changed ? 'cell--changed' : ''}`} style={style} onClick={() => onOpen(b, d)}>
                <b>{label.top}</b>
                {label.lines.map((l) => (
                  <small key={l}>{l}</small>
                ))}
              </button>
            )
          })
        })}
      </div>
      <p className="hint">In labs, 1 and 2 are group numbers.</p>
    </>
  )
}

export default function Week({ section, now, view, setView, dayKey, setDayKey, onSettings, onOpen }) {
  const dates = weekDates(now)
  const status = liveStatus(section, now)
  const day = DAYS.find((d) => d.key === dayKey)
  const holiday = holidayOn(dates[dayKey])
  const isToday = dates[dayKey] === isoDate(now)

  // Swipe left or right over the timetable to move a day, as on iPhone.
  const index = DAYS.findIndex((d) => d.key === dayKey)
  const from = useRef(null)
  const slide = useRef({ index, back: false })
  if (slide.current.index !== index) slide.current = { index, back: index < slide.current.index }

  const pick = (key) => {
    if (key === dayKey) return
    haptic()
    setDayKey(key)
  }
  const touchStart = (e) => {
    from.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const touchEnd = (e) => {
    if (!from.current) return
    const dx = e.changedTouches[0].clientX - from.current.x
    const dy = e.changedTouches[0].clientY - from.current.y
    from.current = null
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    const next = DAYS[index + (dx < 0 ? 1 : -1)]
    if (next) pick(next.key)
  }

  return (
    <>
      <TopBar title="Week" onAction={onSettings} />
      <Title sub={`Section ${section} · ${view === 'day' ? weekLabel(dates) : 'all five days'}`}>Week</Title>
      <Segmented label="View" value={view} onChange={setView} options={[['day', 'Day'], ['grid', 'Grid']]} />

      {view === 'grid' ? (
        <Grid section={section} dates={dates} onOpen={onOpen} />
      ) : (
        <>
          <div className="days" role="tablist" aria-label="Day">
            {DAYS.map((d) => (
              <button
                key={d.key}
                role="tab"
                aria-selected={d.key === dayKey}
                className={`daychip ${d.key === dayKey ? 'is-on' : ''} ${holidayOn(dates[d.key]) ? 'is-holiday' : ''}`}
                onClick={() => pick(d.key)}
              >
                <span>{d.short}</span>
                <b>{asDate(dates[d.key]).getDate()}</b>
              </button>
            ))}
          </div>

          <div className="swipe" onTouchStart={touchStart} onTouchEnd={touchEnd}>
            <div className={`pane ${slide.current.back ? 'pane--back' : ''}`} key={`${dayKey}-${section}`}>
              {holiday ? (
                <div className="card closed">
                  <h2>{holiday.name}</h2>
                  <p>{day.name} is a holiday. No classes.</p>
                  {holiday.note && <p>{holiday.note}</p>}
                </div>
              ) : (
                <ul className="rows">
                  {blocksOn(dayKey, section, dates[dayKey]).map((b) => (
                    <ClassRow
                      key={b.slots[0]}
                      block={b}
                      now={isToday && b.type !== 'break' && status.current?.slots[0] === b.slots[0]}
                      onOpen={(x) => onOpen(x, day)}
                    />
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}
