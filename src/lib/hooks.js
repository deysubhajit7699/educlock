import { useEffect, useRef, useState } from 'react'

/** A ticking clock; also catches up the moment the app returns to the front. */
export function useClock(ms = 15000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const id = setInterval(tick, ms)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [ms])
  return now
}

/** State remembered between visits. */
export function useStickyState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return window.localStorage.getItem(key) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      if (value !== null) window.localStorage.setItem(key, value)
    } catch {
      /* private mode — not worth breaking the page over */
    }
  }, [key, value])
  return [value, setValue]
}

/** True once the page has scrolled past `after` pixels. */
export function useScrolled(after) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > after)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [after])
  return scrolled
}

export function useHashRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, '') || 'today'
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => setRoute(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export const go = (route) => {
  window.location.hash = `/${route}`
}

/* Android's back button closes the top-most layer first (popup, sheet),
   and only then moves between screens. */
const layers = []

export function closeTopLayer() {
  const top = layers[layers.length - 1]
  if (!top) return false
  top.current()
  return true
}

export function useBackLayer(onClose) {
  const ref = useRef(onClose)
  ref.current = onClose
  useEffect(() => {
    layers.push(ref)
    const onKey = (e) => e.key === 'Escape' && layers[layers.length - 1] === ref && ref.current()
    window.addEventListener('keydown', onKey)
    return () => {
      layers.splice(layers.indexOf(ref), 1)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
}
