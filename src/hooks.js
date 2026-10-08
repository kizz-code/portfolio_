import { useEffect, useState } from 'react'

// One IntersectionObserver for every [data-reveal] element on the page.
// Elements are only hidden by CSS when <html> has the `js` class and motion is allowed,
// so the prerendered page is fully readable before (and without) JavaScript.
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    // A clip-path wipe starts fully clipped, which has no visible area, so the
    // observer would never report it. Those are tracked through their container.
    const watchOf = (el) => (el.dataset.reveal === 'clip' ? el.parentElement : el)
    const byWatch = new Map()
    els.forEach((el) => { const t = watchOf(el); byWatch.set(t, [...(byWatch.get(t) || []), el]) })
    const pending = new Set(els)
    const show = (el) => { el.classList.add('in'); pending.delete(el) }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting || !byWatch.has(e.target)) return
          byWatch.get(e.target).forEach(show)
          io.unobserve(e.target)
        })
        // A fast scroll or an anchor jump can carry an element from below the viewport
        // to above it between two frames, so it never "intersects". Reveal anything
        // already scrolled past whenever the observer wakes up.
        pending.forEach((el) => { if (el.getBoundingClientRect().bottom < 0) show(el) })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    byWatch.forEach((_, target) => io.observe(target))
    return () => io.disconnect()
  }, [])
}

// The section whose band crosses the upper third of the viewport is "active".
export function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id) })
      },
      { rootMargin: '-30% 0px -65% 0px' },
    )
    const top = document.getElementById('top')
    const els = [top, ...ids.map((id) => document.getElementById(id))].filter(Boolean)
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  return active === 'top' ? null : active
}

// True once the page has scrolled past a 1px sentinel at the very top.
export function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const sentinel = document.getElementById('scroll-sentinel')
    if (!sentinel) return
    const io = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting))
    io.observe(sentinel)
    return () => io.disconnect()
  }, [])
  return scrolled
}
