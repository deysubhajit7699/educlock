import { Component, createRef } from 'react'

const TIMING = { duration: 340, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }

/**
 * Slides the old screen out while the new one slides in, like iPhone.
 *
 * Just before React swaps the screens, the old one is copied into a fixed,
 * click-through layer. A class component because getSnapshotBeforeUpdate is the
 * only moment React offers while the old DOM still exists.
 */
export default class ScreenSlider extends Component {
  screen = createRef()
  ghost = null

  getSnapshotBeforeUpdate(prev) {
    const node = this.screen.current
    if (prev.screenKey === this.props.screenKey || !node) return null
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null
    node.getAnimations().forEach((a) => a.cancel())
    const { top, left, width } = node.getBoundingClientRect()
    return { copy: node.cloneNode(true), top, left, width, scrolled: window.scrollY, back: this.props.depth < prev.depth }
  }

  componentDidUpdate(prev, _state, snap) {
    if (prev.screenKey === this.props.screenKey) return
    window.scrollTo(0, 0)
    this.clear()
    if (!snap) return

    const { copy, top, left, width, scrolled, back } = snap
    Object.assign(copy.style, { position: 'absolute', top: `${top}px`, left: `${left}px`, width: `${width}px`, margin: '0' })
    // keep the old top bar where it was on screen
    const bar = copy.querySelector('.topbar')
    if (bar) Object.assign(bar.style, { position: 'relative', transform: `translateY(${scrolled}px)` })

    const ghost = document.createElement('div')
    ghost.className = 'ghost'
    ghost.setAttribute('aria-hidden', 'true')
    ghost.inert = true
    ghost.append(copy)
    document.body.append(ghost)
    this.ghost = ghost

    const way = back ? -1 : 1
    const incoming = this.screen.current
    // re-blurring moving glass costs frames and looks no different over the plain backdrop
    incoming.classList.add('is-sliding')
    // entry animations inside the new screen would fight the slide
    incoming.getAnimations({ subtree: true }).forEach((a) => a.finish())
    incoming.animate([{ transform: `translateX(${way * 100}vw)` }, { transform: 'translateX(0)' }], TIMING)
    const out = copy.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-way * 100}vw)` }], {
      ...TIMING,
      fill: 'forwards',
    })
    const done = () => {
      ghost.remove()
      incoming.classList.remove('is-sliding')
    }
    out.onfinish = out.oncancel = done
    // the finish event waits for a frame; never leave the copy behind without one
    this.timer = setTimeout(done, 1500)
  }

  componentWillUnmount() {
    this.clear()
  }

  clear() {
    clearTimeout(this.timer)
    this.ghost?.remove()
    this.ghost = null
  }

  render() {
    const { screenKey, className, children } = this.props
    return (
      <main ref={this.screen} key={screenKey} className={className}>
        {children}
      </main>
    )
  }
}
