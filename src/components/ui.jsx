import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useBackLayer, useScrolled } from '../lib/hooks.js'
import { haptic } from '../lib/haptics.js'
import { describe, endOf, labName, minutesLong, rangeOf, startOf } from '../lib/routine.js'
import { BADGE } from '../data/routine.js'
import Icon from './Icon.jsx'

/** iPhone-style bar: clear over the large title, frosted once you scroll, when
 *  the small title fades in. `pinned` keeps the title visible all the time. */
export function NavBar({ title, left, right, pinned = false }) {
  const scrolled = useScrolled(36)
  return (
    <div className={`topbar ${scrolled ? 'is-scrolled' : ''} ${pinned ? 'is-pinned' : ''}`}>
      {left}
      <b className="topbar__title" aria-hidden={!pinned}>
        {title}
      </b>
      {right}
    </div>
  )
}

export function TopBar({ title, icon = 'dots', label = 'Settings', onAction }) {
  return (
    <NavBar
      title={title}
      left={
        <span className="pill glass">
          <Icon name="cap" size={17} /> {BADGE}
        </span>
      }
      right={
        <button className="round glass" onClick={onAction} aria-label={label}>
          <Icon name={icon} size={20} />
        </button>
      }
    />
  )
}

export function Title({ children, sub }) {
  return (
    <header className="title">
      <h1>{children}</h1>
      {sub && <p>{sub}</p>}
    </header>
  )
}

export function Segmented({ options, value, onChange, label }) {
  const index = options.findIndex(([v]) => v === value)
  return (
    <div className="segmented" role="group" aria-label={label} style={{ '--n': options.length, '--i': index }}>
      <span className="segmented__thumb" aria-hidden="true" />
      {options.map(([v, text]) => (
        <button
          key={v}
          className={v === value ? 'is-on' : ''}
          aria-pressed={v === value}
          onClick={() => {
            if (v !== value) haptic()
            onChange(v)
          }}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="switch"
      onClick={() => {
        onChange(!checked)
        haptic()
      }}
    >
      <i />
    </button>
  )
}

/** One timetable entry: times on the left, card on the right. */
export function ClassRow({ block, now, onOpen }) {
  if (block.type === 'break') {
    return (
      <li className="row row--break">
        <div className="row__time">
          <b>{startOf(block)}</b>
        </div>
        <div className="breakpill">
          <Icon name="coffee" size={16} /> Break · {minutesLong(block)} min
        </div>
      </li>
    )
  }
  const info = describe(block)
  return (
    <li className="row">
      <div className="row__time">
        <b>{startOf(block)}</b>
        <span>{endOf(block)}</span>
      </div>
      <button className={`card classcard ${now ? 'is-now' : ''} ${block.cancelled ? 'is-off' : ''}`} onClick={() => onOpen(block)}>
        {block.type === 'lab' ? (
          <>
            <strong>{info.title}</strong>
            {block.groups.map((g) => (
              <span className="labrow" key={g.group}>
                <b>{g.group}</b>
                <span>
                  <strong>{labName(g.code)}</strong>
                  <small>
                    Room {g.room} · {g.faculty} + {g.assist}
                  </small>
                </span>
              </span>
            ))}
          </>
        ) : (
          <>
            <em>{info.code}</em>
            <strong>{info.title}</strong>
            <small>{info.who}</small>
          </>
        )}
        {block.cancelled ? (
          <span className="badge badge--off">CANCELLED</span>
        ) : block.changed ? (
          <span className="badge badge--changed">CHANGED</span>
        ) : (
          now && <span className="badge">NOW</span>
        )}
        <span className="sr-only">{rangeOf(block)}</span>
      </button>
    </li>
  )
}

const CLOSE_MS = 220
const DRAG_TO_CLOSE = 90

/** Bottom sheet. Drag the handle down, tap the dim area, press Escape or use
 *  Android back to close it. */
export function Sheet({ onClose, label, children }) {
  const [closing, setClosing] = useState(false)
  const [drag, setDrag] = useState(0)
  const panel = useRef(null)
  const from = useRef(null)
  const dragged = useRef(false)
  const timer = useRef(0)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  // Play the slide-down first, then tell the app.
  const close = useCallback(() => {
    if (timer.current) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onCloseRef.current()
    setClosing(true)
    timer.current = setTimeout(() => onCloseRef.current(), CLOSE_MS)
  }, [])
  useBackLayer(close)

  useEffect(() => {
    const before = document.activeElement
    panel.current.focus({ preventScroll: true })
    return () => {
      clearTimeout(timer.current)
      timer.current = 0
      before?.focus?.({ preventScroll: true })
    }
  }, [])

  const down = (e) => {
    from.current = e.clientY
    dragged.current = false
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (from.current === null) return
    const by = Math.max(0, e.clientY - from.current)
    if (by > 6) dragged.current = true
    setDrag(by)
  }
  const up = () => {
    from.current = null
    if (drag > DRAG_TO_CLOSE) close()
    else setDrag(0)
  }

  return createPortal(
    <div className={`overlay ${closing ? 'is-closing' : ''}`} onClick={close}>
      <div
        ref={panel}
        tabIndex={-1}
        className="sheet glass"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        style={drag ? { translate: `0 ${drag}px`, transition: from.current === null ? undefined : 'none' } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="sheet__grab"
          aria-label="Close"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClick={() => !dragged.current && close()}
        />
        {children}
      </div>
    </div>,
    document.body
  )
}

export function ListRow({ icon, badge, title, note, onClick, href }) {
  const body = (
    <>
      {icon && (
        <span className="tile">
          <Icon name={icon} size={20} />
        </span>
      )}
      {badge && <span className="tile tile--text">{badge}</span>}
      <span className="listrow__text">
        <strong>{title}</strong>
        {note && <small>{note}</small>}
      </span>
      {(onClick || href) && <Icon name="chevron" size={18} />}
    </>
  )
  if (href) {
    return (
      <a className="listrow" href={href} target="_blank" rel="noreferrer noopener">
        {body}
      </a>
    )
  }
  return onClick ? (
    <button className="listrow" onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className="listrow">{body}</div>
  )
}
