import { useEffect, useState } from 'react'

// ── Layout ticks ─────────────────────────────────────────────────
// Measured drawings (the name's width, the schematic wires, the growing photo) re-measure when
// the layout may have moved: resize, fonts arriving, images loading, the page changing height.
// One shared, debounced schedule for all of them.
const layoutFns = new Set()
let layoutTimer = 0
let layoutWired = false
const runLayout = () => { layoutTimer = 0; layoutFns.forEach((fn) => fn()) }
export const scheduleLayout = () => { clearTimeout(layoutTimer); layoutTimer = setTimeout(runLayout, 90) }

function wireLayout() {
  if (layoutWired) return
  layoutWired = true
  addEventListener('resize', scheduleLayout)
  addEventListener('load', scheduleLayout)
  if (document.fonts) {
    document.fonts.ready?.then(scheduleLayout)
    document.fonts.addEventListener?.('loadingdone', scheduleLayout)
  }
  document.querySelectorAll('img').forEach((im) => { if (!im.complete) im.addEventListener('load', scheduleLayout, { once: true }) })
  const main = document.getElementById('main')
  if (main && 'ResizeObserver' in window) {
    let first = true
    new ResizeObserver(() => { if (first) { first = false; return } scheduleLayout() }).observe(main)
  }
}

// Runs fn now and on every layout tick until unmount.
export function useLayoutTick(fn) {
  useEffect(() => {
    wireLayout()
    fn()
    layoutFns.add(fn)
    return () => { layoutFns.delete(fn) }
  }, [fn])
}

// ── Scroll reveals ───────────────────────────────────────────────
// [data-reveal="draw|wipe|snap|rows"] gets `.in` when it scrolls into view. Elements only start
// hidden under html.pre (index.html), so the prerendered page is fully readable without JS.
// Reduced motion still reveals on scroll, but CSS turns each reveal into a plain fade.
// [data-count] numbers inside a revealed element count up from zero.
const MARGINS = { wipe: '0px 0px 12% 0px', rows: '0px 0px -6% 0px', snap: '0px 0px -4% 0px', draw: '0px 0px -10% 0px' }

function countUp(n, reduce) {
  const to = parseFloat(n.dataset.count)
  if (Number.isNaN(to)) return
  const dec = parseInt(n.dataset.dec || '0', 10)
  const pre = n.dataset.prefix || ''
  const suf = n.dataset.suffix || ''
  const fmt = n.dataset.sep
    ? (v) => pre + Math.round(v).toLocaleString('en-US') + suf
    : (v) => pre + v.toFixed(dec) + suf
  const final = n.textContent
  if (reduce) return
  const t0 = performance.now()
  const dur = 900
  const step = (t) => {
    const k = Math.min(1, Math.max(0, (t - t0) / dur))
    n.textContent = k < 1 ? fmt(to * (1 - (1 - k) ** 3)) : final
    if (k < 1) requestAnimationFrame(step)
  }
  n.textContent = fmt(0)
  requestAnimationFrame(step)
}

export function useReveal() {
  useEffect(() => {
    const root = document.documentElement
    const reduce = root.classList.contains('rm')
    const els = [...document.querySelectorAll('[data-reveal]')]
    if (!els.length) return undefined
    const reveal = (el) => {
      if (el.classList.contains('in')) return
      el.classList.add('in')
      // Only count while the pre-states are live: otherwise the number has been readable all along.
      if (root.classList.contains('pre')) el.querySelectorAll('[data-count]').forEach((n) => countUp(n, reduce))
    }
    if (!('IntersectionObserver' in window)) { els.forEach(reveal); return undefined }

    const ios = Object.entries(MARGINS).map(([kind, rootMargin]) => {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target) } })
      }, { rootMargin })
      els.filter((el) => el.dataset.reveal === kind).forEach((el) => io.observe(el))
      return io
    })
    // Safety net: anything on screen (or already scrolled past) once scrolling pauses is shown,
    // so a fast scroll or an anchor jump can never leave a block hidden.
    const sweep = () => {
      const vh = innerHeight
      els.forEach((el) => {
        if (el.classList.contains('in')) return
        if (el.getBoundingClientRect().top < vh) reveal(el)
      })
    }
    let idle = 0
    const onScroll = () => { clearTimeout(idle); idle = setTimeout(sweep, 260) }
    addEventListener('scroll', onScroll, { passive: true })
    layoutFns.add(sweep)
    return () => {
      ios.forEach((io) => io.disconnect())
      removeEventListener('scroll', onScroll)
      clearTimeout(idle)
      layoutFns.delete(sweep)
    }
  }, [])
}

// Which nav section you are reading: the last of #top and `ids` (in page order) whose top has
// passed a line 32% down the viewport. Returns null while in the hero (#top).
// Measured on scroll (once per frame) rather than with an IntersectionObserver band, because a
// band goes quiet in sections that are not in the nav (Also built sits between Work and AI build)
// and never reaches a last section too short to scroll that far up.
export function useActiveSection(ids) {
  const key = ids.join(' ')
  const [active, setActive] = useState(null)

  useEffect(() => {
    const order = ['top', ...key.split(' ')]
    let frame = 0

    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.32
      let current = null
      for (const id of order) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      // At the very bottom of the page the last section is the one on screen, even if its top
      // never reached the line.
      const root = document.documentElement
      const last = document.getElementById(order[order.length - 1])
      if (last && window.scrollY + window.innerHeight >= root.scrollHeight - 2) current = last.id
      setActive(current) // same value: React skips the re-render
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [key])

  return active === 'top' ? null : active
}

// Keyboard focus only (a mouse click on a link needs no help). Browsers too old for the
// :focus-visible selector get the nudge for every focus, which is harmless.
const focusVisible = (el) => {
  try { return el.matches(':focus-visible') } catch { return true }
}

// Keyboard focus never ends up hidden under the sticky nav, or under a case study's sticky close
// bar. Browsers scroll a newly focused element into view only when it is off screen, and one
// behind the bar still counts as on screen, so Shift+Tab back up the page can leave it there.
// One frame after focus moves (after the browser's own scroll), nudge it clear.
export function useFocusInView() {
  useEffect(() => {
    const GAP = 16
    let frame = 0
    const onFocus = (e) => {
      const el = e.target
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!(el instanceof Element) || el !== document.activeElement || !focusVisible(el)) return
        // Things that live in the bars themselves, or are fixed to the screen, never need it.
        if (el.closest('.nav, .case-head, .skip-link')) return
        const scroller = el.closest('.case-scroll')
        if (scroller === el) return
        const cover = scroller ? scroller.querySelector('.case-head') : document.querySelector('.nav')
        if (!cover) return
        const edge = cover.getBoundingClientRect().bottom
        const r = el.getBoundingClientRect()
        if (r.top >= edge + GAP || r.bottom <= 0) return
        const by = r.top - edge - GAP
        if (scroller) scroller.scrollBy({ top: by, behavior: 'instant' })
        else window.scrollBy({ top: by, behavior: 'instant' })
      })
    }
    document.addEventListener('focusin', onFocus)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('focusin', onFocus)
    }
  }, [])
}
