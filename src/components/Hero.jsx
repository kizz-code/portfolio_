import { useEffect, useRef, useState } from 'react'
import { heroStack, links, proof } from '../data.js'
import { ArrowDown, ArrowUpRight, FileText, Trophy } from './icons.jsx'
import { motionOK, useMagnetic } from './motion.jsx'

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

// Real product screens stacked in 3D. They shuffle forward every few seconds,
// tilt toward the pointer, and pause while hovered, focused or off-screen.
function ShotStack() {
  const [front, setFront] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(true)
  const shots = useRef(null)
  const n = heroStack.length

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(shots.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (paused || !visible || !motionOK()) return
    const id = setInterval(() => setFront((f) => (f + 1) % n), 3600)
    return () => clearInterval(id)
  }, [paused, visible, n])

  useEffect(() => {
    const el = shots.current
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const wrap = el.parentElement
    let frame = 0
    const move = (e) => {
      const r = wrap.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${-9 + x * 12}deg`)
        el.style.setProperty('--rx', `${5 - y * 9}deg`)
      })
    }
    const leave = () => { cancelAnimationFrame(frame); el.style.removeProperty('--ry'); el.style.removeProperty('--rx') }
    wrap.addEventListener('pointermove', move)
    wrap.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(frame); wrap.removeEventListener('pointermove', move); wrap.removeEventListener('pointerleave', leave) }
  }, [])

  const current = heroStack[front]
  return (
    <div
      className="stack-wrap shots-in"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="shots" ref={shots}>
        {heroStack.map((s, i) => {
          const p = (i - front + n) % n
          return (
            <a key={s.img} className="shot" data-p={p} href={s.href} tabIndex={p === 0 ? 0 : -1} aria-hidden={p === 0 ? undefined : 'true'}>
              <span className="visually-hidden">{s.name}: {s.note}</span>
              <img src={`/img/${s.img}.webp`} width={s.w} height={s.h} alt="" decoding="async"
                fetchpriority={i === 0 ? 'high' : undefined} />
            </a>
          )
        })}
      </div>
      <div className="shots-caption">
        <div className="shots-dots" role="group" aria-label="Choose a screen">
          {heroStack.map((s, i) => (
            <button key={s.img} type="button" aria-pressed={front === i} aria-label={`Show ${s.name}`} onClick={() => setFront(i)} />
          ))}
        </div>
        <p className="shots-label"><strong>{current.name}</strong>, {current.note}</p>
      </div>
    </div>
  )
}

export default function Hero() {
  const cta = useRef(null)
  useMagnetic(cta)
  const words = ['I', 'build', 'products', 'from']

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-grid">
          <div>
            <p className="label hero-eyebrow enter">Kshitiz Kumar · Software engineer</p>
            <h1 id="hero-title" className="hero-title">
              {words.map((w, i) => (
                <span key={w}><span className="w"><span style={{ '--wi': i }}>{w}</span></span>{' '}</span>
              ))}
              <em><span className="hl">
                <span className="w"><span style={{ '--wi': 4 }}>interface</span></span>{' '}
                <span className="w"><span style={{ '--wi': 5 }}>to</span></span>{' '}
                <span className="w"><span style={{ '--wi': 6 }}>backend</span></span>
              </span></em><span className="w"><span style={{ '--wi': 6 }}>.</span></span>
            </h1>
            <p className="hero-sub enter" style={{ '--d': 520 }}>
              I'm Kshitiz, a 4th-year CS student at IET DAVV. I ship analytics features on a <strong>live fintech
              platform at Equinext</strong>, and I built the money-mule tracing engine that <strong>won Void Hacks 8.0</strong>.
            </p>
            <div className="hero-ctas enter" style={{ '--d': 600 }}>
              <a ref={cta} href="#work" className="btn btn-primary">
                View selected work <ArrowDown className="arrow-d" size={16} />
              </a>
              <a href={links.resume} className="btn" download="Kshitiz_Kumar_Resume.pdf">
                <FileText size={16} /> Download résumé
              </a>
            </div>
            <p className="hero-secondary enter" style={{ '--d': 660 }}>
              <a className="link ext" href={links.resume} target="_blank" rel="noreferrer">View résumé<ArrowUpRight size={14} /><NewTab /></a>
              <a className="link ext" href={links.github} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={14} /><NewTab /></a>
              <a className="link ext" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn<ArrowUpRight size={14} /><NewTab /></a>
            </p>
          </div>
          <ShotStack />
        </div>

        <ul className="proof" aria-label="At a glance">
          {proof.map((p, i) => (
            <li key={p.title} style={{ '--pi': i }}>
              <a href={p.href} className="spot">
                <span className={`proof-tag${p.accent ? ' accent' : ''}`}>
                  {p.accent && <Trophy size={11} />} {p.tag}
                </span>
                <span className="proof-title">{p.title}</span>
                <span className="proof-sub">{p.sub}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
