import { useEffect, useRef, useState } from 'react'
import { heroShots, links, status } from '../data.js'
import { ArrowDown, ArrowRight, GithubLogo, LinkedinLogo, FileText, Trophy } from './icons.jsx'
import { motionOK, useMagnetic } from './motion.jsx'

function Name() {
  let c = 0
  const row = (word, tail) => (
    <span className="row">
      {[...word].map((ch, i) => (
        <span key={i} className="ch"><span style={{ '--c': c++ }}>{ch}</span></span>
      ))}
      {tail}
    </span>
  )
  return (
    <h1 id="hero-title" className="hero-name" aria-label="Kshitiz Kumar">
      <span aria-hidden="true">
        {row('Kshitiz')}
        {row('Kumar', <span className="ch"><span className="dot" style={{ '--c': 12 }}>.</span></span>)}
      </span>
    </h1>
  )
}

// Real product screens stacked in 3D. They shuffle forward every few seconds,
// tilt toward the pointer, and pause while hovered or focused.
function ShotStack() {
  const [front, setFront] = useState(0)
  const [paused, setPaused] = useState(false)
  const shots = useRef(null)
  const n = heroShots.length

  useEffect(() => {
    if (paused || !motionOK()) return
    const id = setInterval(() => setFront((f) => (f + 1) % n), 3800)
    return () => clearInterval(id)
  }, [paused, n])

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
        el.style.setProperty('--ry', `${-10 + x * 12}deg`)
        el.style.setProperty('--rx', `${6 - y * 10}deg`)
      })
    }
    const leave = () => { cancelAnimationFrame(frame); el.style.removeProperty('--ry'); el.style.removeProperty('--rx') }
    wrap.addEventListener('pointermove', move)
    wrap.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(frame); wrap.removeEventListener('pointermove', move); wrap.removeEventListener('pointerleave', leave) }
  }, [])

  const current = heroShots[front]
  return (
    <div
      className="stack-wrap shots-in"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="shots" ref={shots}>
        {heroShots.map((s, i) => {
          const p = (i - front + n) % n
          return (
            <a key={s.img} className="shot" data-p={p} href={s.href} tabIndex={p === 0 ? 0 : -1}
              aria-label={`${s.name}: ${s.note}`} aria-hidden={p === 0 ? undefined : 'true'}>
              <img src={`/img/${s.img}.webp`} width={s.w} height={s.h} alt="" decoding="async"
                fetchpriority={i === 0 ? 'high' : undefined} />
            </a>
          )
        })}
      </div>
      <div className="shots-caption">
        <div className="shots-dots" role="group" aria-label="Choose a screen">
          {heroShots.map((s, i) => (
            <button key={s.img} type="button" aria-pressed={front === i} aria-label={`Show ${s.name}`} onClick={() => setFront(i)} />
          ))}
        </div>
        <p className="shots-label"><strong>{current.name}</strong>, {current.note.charAt(0).toLowerCase() + current.note.slice(1)}</p>
      </div>
    </div>
  )
}

export default function Hero() {
  const cta = useRef(null)
  useMagnetic(cta)

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-grid">
          <div>
            <p className="label hero-eyebrow rise" style={{ '--d': 0 }}>Software developer, CS undergrad at IET DAVV</p>
            <Name />
            <p className="lead hero-sub rise" style={{ '--d': 450 }}>
              I build data-heavy software: <strong>fund research tools at Equinext</strong>, and a money-mule
              tracing engine that <strong>won Void Hacks 8.0</strong>.
            </p>
            <div className="hero-ctas rise" style={{ '--d': 560 }}>
              <a ref={cta} href="#work" className="btn btn-primary">
                View work <ArrowDown className="arrow-d" size={16} />
              </a>
              <a href={links.resume} className="btn" target="_blank" rel="noreferrer">
                <FileText size={16} /> Resume<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <a href={links.github} className="icon-btn" target="_blank" rel="noreferrer" aria-label="GitHub profile" data-tip="GitHub">
                <GithubLogo size={20} />
              </a>
              <a href={links.linkedin} className="icon-btn" target="_blank" rel="noreferrer" aria-label="LinkedIn profile" data-tip="LinkedIn">
                <LinkedinLogo size={20} />
              </a>
            </div>
          </div>
          <ShotStack />
        </div>

        <ul className="creds rise" style={{ '--d': 700 }} aria-label="Current status">
          {status.map((s) => (
            <li key={s.org}>
              <a href={s.href}>
                <span className={`cred-tag${s.award ? ' award' : ''}`}>
                  {s.award && <Trophy size={12} />}{s.tag}
                </span>
                <span className="cred-role">{s.role}</span>
                <span className="cred-org">{s.org}</span>
                <ArrowRight className="go" size={18} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
