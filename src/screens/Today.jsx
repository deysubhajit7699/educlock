import { DAYS } from '../data/routine.js'
import { holidayOn, isoDate } from '../data/holidays.js'
import { liveStatus, minutesOf } from '../lib/live.js'
import { blocksOn, dayForDate, describe, endOf, firstSlot, fmtMin, lastSlot, rangeOf } from '../lib/routine.js'
import Icon from '../components/Icon.jsx'
import { ClassRow, Title, TopBar } from '../components/ui.jsx'

const longDate = (d) => `${d.toLocaleDateString('en-GB', { weekday: 'long' })}, ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`
const inWords = (mins) => (mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`)

export default function Today({ section, now, onSettings, onOpen }) {
  const status = liveStatus(section, now)
  const mins = minutesOf(now)
  const day = dayForDate(now)
  const holiday = holidayOn(now)
  const classes = (key, date) => blocksOn(key, section, isoDate(date)).filter((b) => b.type !== 'break')
  const listed = day && !holiday ? classes(day.key, now) : []
  const todays = listed.filter((b) => !b.cancelled)
  const current = status.current && status.current.type !== 'break' ? status.current : null
  const onBreak = status.current?.type === 'break'
  const ahead = listed.filter((b) => firstSlot(b).start > mins)
  const coming = ahead.filter((b) => !b.cancelled)
  const next = coming[0]

  const rows = (blocks, dayMeta) => (
    <ul className="rows">
      {blocks.map((b) => (
        <ClassRow key={b.slots[0]} block={b} onOpen={(x) => onOpen(x, dayMeta)} />
      ))}
    </ul>
  )

  let body
  if (current) {
    const info = describe(current)
    const done = Math.round(status.progress * 100)
    const later = ahead.filter((b) => b !== next)
    body = (
      <>
        <button className="hero" onClick={() => onOpen(current, day)}>
          <span className="hero__top">
            <b>
              <i className="dot" /> IN CLASS
            </b>
            <span>{rangeOf(current)}</span>
          </span>
          <strong>{info.title}</strong>
          <small>{info.who}</small>
          <span className="bar">
            <i style={{ width: `${done}%` }} />
          </span>
          <span className="hero__foot">
            <span>
              <b>{status.remaining}</b> min left
            </span>
            <span>{done}% done</span>
          </span>
        </button>

        <div className="stats">
          <div className="card stat">
            <span>{next ? `Up next · ${fmtMin(firstSlot(next).start)}` : 'Up next'}</span>
            <Icon name="clock" size={18} />
            <strong>{next ? describe(next).title : 'Nothing'}</strong>
            <small>{next ? `in ${inWords(firstSlot(next).start - mins)}` : 'This is the last class'}</small>
          </div>
          <div className="card stat">
            <span>Classes today</span>
            <Icon name="calendar" size={18} />
            <strong>{todays.length}</strong>
            <small>
              Ends {endOf(todays[todays.length - 1])} {lastSlot(todays[todays.length - 1]).end >= 720 ? 'PM' : 'AM'}
            </small>
          </div>
        </div>

        {later.length > 0 && (
          <>
            <h2 className="heading">Later today</h2>
            {rows(later, day)}
          </>
        )}
      </>
    )
  } else if (next) {
    const info = describe(next)
    body = (
      <>
        <button className="hero" onClick={() => onOpen(next, day)}>
          <span className="hero__top">
            <b>{onBreak ? 'BREAK · UP NEXT' : 'UP NEXT'}</b>
            <span>{rangeOf(next)}</span>
          </span>
          <strong>{info.title}</strong>
          <small>{info.who}</small>
          <span className="hero__foot">
            <span>
              <b>{inWords(firstSlot(next).start - mins)}</b> to go
            </span>
          </span>
        </button>
        {ahead.length > 1 && (
          <>
            <h2 className="heading">Then</h2>
            {rows(ahead.filter((b) => b !== next), day)}
          </>
        )}
      </>
    )
  } else {
    // Holiday, weekend, or the day is over: point at the next class day.
    const back = status.next
    const backDay = back && DAYS.find((d) => d.key === back.day.key)
    const [heading, note] = holiday
      ? [holiday.name, 'College is closed. No classes today.']
      : !day
        ? ['Weekend', 'No classes today.']
        : listed.length && !todays.length
          ? ['No classes', 'Today’s classes are cancelled.']
          : ['All done', 'No more classes today.']
    body = (
      <>
        <div className="card closed">
          <span className="closed__icon">
            <Icon name={holiday ? 'gift' : 'moon'} size={34} />
          </span>
          <h2>{heading}</h2>
          <p>{note}</p>
        </div>
        {back && (
          <>
            <h2 className="heading">Back on {longDate(back.date)}</h2>
            {rows(classes(backDay.key, back.date), backDay)}
          </>
        )}
      </>
    )
  }

  return (
    <>
      <TopBar title="Today" onAction={onSettings} />
      <Title sub={`${longDate(now)}${holiday || !day ? '' : ` · Section ${section}`}`}>Today</Title>
      {body}
    </>
  )
}
