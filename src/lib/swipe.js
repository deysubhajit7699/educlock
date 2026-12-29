import { useLayoutEffect, useRef } from 'react'

const EDGE = 28 // px at both sides that belong to the phone's own back gesture
const START = 10 // px before we decide: sideways swipe or normal scrolling
const FAR = 70 // px that change the screen
const FLICK = 0.45 // px per ms: a short quick swipe is enough too
// the day view on Week has its own swipe, so it keeps it
const NOT_HERE = 'input, select, textarea, .swipe, .days, .tabbar, .draftchip, .overlay'

/** Swipe sideways to move between the tabs. `tab` is null where swiping is off.
 *  The page moves with "left": ScreenSlider then carries on from where the
 *  finger let go. */
export function useSwipeTabs(order, tab, onPick) {
  const pick = useRef(onPick)
  pick.current = onPick

  useLayoutEffect(() => {
    const at = order.indexOf(tab)
    if (at < 0) return undefined
    let touch = null
    let leaving = false // the next screen is on its way
    let page = null
    let bar = null

    // the page and the pill follow the finger a little
    const pull = (dx) => {
      page.classList.add('is-pulled')
      page.style.position = 'relative'
      page.style.left = `${dx}px`
      page.style.opacity = 1 - Math.min(Math.abs(dx) / 160, 0.5)
      if (!bar) return
      bar.dataset.drag = '1'
      bar.style.setProperty('--pull', `${-dx * 0.4}px`)
    }
    const release = () => {
      if (page) {
        page.classList.remove('is-pulled')
        page.style.position = page.style.left = page.style.opacity = ''
      }
      if (!bar) return
      delete bar.dataset.drag
      bar.style.removeProperty('--pull')
    }
    const settle = () => {
      const from = page?.style.left
      release()
      if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      page.animate([{ position: 'relative', left: from }, { position: 'relative', left: '0px' }], { duration: 220, easing: 'ease-out' })
    }

    const onStart = (e) => {
      if (leaving) return
      if (touch?.sideways) settle()
      touch = null
      const { clientX: x, clientY: y } = e.touches[0]
      if (e.touches.length > 1 || x < EDGE || x > window.innerWidth - EDGE) return
      if (e.target.closest(NOT_HERE) || String(window.getSelection())) return
      page = document.querySelector('#root .screen')
      bar = document.querySelector('.tabbar')
      if (page) touch = { x, y, time: e.timeStamp, sideways: false, dx: 0 }
    }
    const onCancel = () => {
      if (touch?.sideways) settle()
      touch = null
    }
    const onMove = (e) => {
      if (!touch) return
      if (e.touches.length > 1) return onCancel() // zooming
      const dx = e.touches[0].clientX - touch.x
      const dy = e.touches[0].clientY - touch.y
      if (!touch.sideways) {
        if (Math.hypot(dx, dy) < START) return
        if (Math.abs(dx) < Math.abs(dy) * 1.5) {
          touch = null // normal scrolling
          return
        }
        touch.sideways = true
      }
      touch.dx = dx
      touch.next = order[at + (dx < 0 ? 1 : -1)]
      // nothing on that side: the page gives only a little, so it feels like the end
      pull(dx * (touch.next ? 0.5 : 0.12))
    }
    const onEnd = (e) => {
      const t = touch
      touch = null
      if (!t?.sideways) return
      const speed = Math.abs(t.dx) / Math.max(1, e.timeStamp - t.time)
      const enough = Math.abs(t.dx) >= FAR || (Math.abs(t.dx) >= 30 && speed >= FLICK)
      if (!enough || !t.next) return settle()
      leaving = true // the pull is let go once the new screen is drawn, so the old one does not jump back
      pick.current(t.next)
    }

    const events = { touchstart: onStart, touchmove: onMove, touchend: onEnd, touchcancel: onCancel }
    Object.entries(events).forEach(([name, fn]) => window.addEventListener(name, fn, { passive: true }))
    return () => {
      release()
      Object.entries(events).forEach(([name, fn]) => window.removeEventListener(name, fn))
    }
  }, [order, tab])
}
