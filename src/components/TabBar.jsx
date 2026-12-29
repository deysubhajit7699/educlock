import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { haptic } from '../lib/haptics.js'
import Icon from './Icon.jsx'

const TOP = 40 // this close to the top of the page the bar is always open
const TURN = 16 // px of scrolling one way before the bar reacts, so a shaky finger does not flip it

/** Scrolling down shrinks the bar to one round button, scrolling up opens it again. */
function useShrink(tab) {
  const [small, setSmall] = useState(false)
  const turn = useRef(0) // where the finger last changed direction
  const open = () => {
    turn.current = window.scrollY
    setSmall(false)
  }
  useEffect(open, [tab])
  useEffect(() => {
    let last = window.scrollY
    let down = false
    const onScroll = () => {
      // Leave out the rubber-band area past both ends of the page
      const end = document.documentElement.scrollHeight - window.innerHeight
      const y = Math.max(0, Math.min(window.scrollY, end))
      if (y === last) return
      if (y > last !== down) {
        down = y > last
        turn.current = last
      }
      last = y
      if (y <= TOP) setSmall(false)
      else if (Math.abs(y - turn.current) >= TURN) setSmall(down)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return [small, open]
}

/** Only the open tab shows its name, and the pill slides to it. */
export default function TabBar({ tabs, tab, onPick }) {
  const index = Math.max(0, tabs.findIndex(([id]) => id === tab))
  const [, , current] = tabs[index]
  const [small, open] = useShrink(tab)

  // The pill and the button need the width of the name in pixels to animate to it
  const labels = useRef([])
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = labels.current[index]
    const measure = () => setWidth(el.offsetWidth)
    measure()
    // runs again when the font arrives or the text size changes
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [index])

  // inert takes '' and not true: React 18 does not know the attribute
  return (
    <nav className={`tabbar glass ${small ? 'is-small' : ''}`} aria-label="Sections" style={{ '--n': tabs.length, '--i': index, '--label': `${width}px` }}>
      <div className="tabbar__items" inert={small ? '' : undefined}>
        <span className="tabbar__pill" aria-hidden="true" />
        {tabs.map(([id, label, icon], i) => (
          <button key={id} className={i === index ? 'is-on' : ''} aria-current={i === index ? 'page' : undefined} onClick={() => onPick(id)}>
            <Icon name={icon} />
            <span
              ref={(el) => {
                labels.current[i] = el
              }}
            >
              {label}
            </span>
          </button>
        ))}
      </div>
      <button
        className="tabbar__open"
        inert={small ? undefined : ''}
        aria-label="Show all sections"
        onClick={() => {
          haptic()
          open()
        }}
      >
        <Icon name={current} size={24} />
      </button>
    </nav>
  )
}
