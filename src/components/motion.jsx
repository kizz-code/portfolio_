import { Fragment, useEffect, useRef, useState } from 'react'

const motionOK = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: no-preference)').matches

// Splits a heading into words that rise out of clipping boxes when the parent
// [data-reveal="words"] scrolls in. The full text stays in the DOM for readers.
export function SplitWords({ text, offset = 0 }) {
  // The space sits between the clipping boxes: inside an inline-block it would collapse.
  return text.split(' ').map((word, i, all) => (
    <Fragment key={i}>
      <span className="w"><span style={{ '--wi': i + offset }}>{word}</span></span>
      {i < all.length - 1 && ' '}
    </Fragment>
  ))
}

// Counts a figure up from zero the first time it scrolls into view.
// Renders the final value on the server, so no-JS and crawlers see the real number.
export function CountUp({ value }) {
  const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/)
  const ref = useRef(null)
  const [text, setText] = useState(() => (/^\d{4,}$/.test(value) ? Number(value).toLocaleString('en-US') : value))

  useEffect(() => {
    const el = ref.current
    if (!el || !match || !motionOK()) return
    const target = parseFloat(match[1])
    const decimals = (match[1].split('.')[1] || '').length
    const suffix = match[2]
    const fmt = (v) => (decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString('en-US')) + suffix
    if (target === 0) return
    let frame = 0
    // Not on screen yet: park at zero so it can count up when it arrives.
    if (el.getBoundingClientRect().top > window.innerHeight) setText(fmt(0))
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const dur = 1400
      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur)
        const eased = 1 - Math.pow(1 - t, 4)
        setText(fmt(target * eased))
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      setText(fmt(0))
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(frame) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <span ref={ref}>{text}</span>
}

// One pointer listener for every .spot surface: sets --mx/--my for the glow.
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const move = (e) => {
      const el = e.target.closest?.('.spot')
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointermove', move, { passive: true })
    return () => document.removeEventListener('pointermove', move)
  }, [])
}

// Pulls an element a few pixels toward the pointer (fine pointers, motion allowed).
export function useMagnetic(ref, strength = 0.25) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    let frame = 0
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left - r.width / 2) * strength
      const y = (e.clientY - r.top - r.height / 2) * strength
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => { el.style.translate = `${x}px ${y}px` })
    }
    const leave = () => { cancelAnimationFrame(frame); el.style.translate = '' }
    el.classList.add('magnetic')
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [ref, strength])
}

export { motionOK }
