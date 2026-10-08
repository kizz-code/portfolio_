import { useEffect, useRef } from 'react'
import { links, status } from '../data.js'
import { ArrowDown, ArrowRight, GithubLogo, LinkedinLogo, FileText, Trophy } from './icons.jsx'

// Pulls the primary CTA a few pixels toward the pointer. Fine pointers only,
// writes the transform directly (no React state), and respects reduced motion.
function useMagnetic(ref, strength = 0.22) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ok = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    if (!ok.matches) return
    let frame = 0
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left - r.width / 2) * strength
      const y = (e.clientY - r.top - r.height / 2) * strength
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => { el.style.transform = `translate(${x}px, ${y}px)` })
    }
    const leave = () => { cancelAnimationFrame(frame); el.style.transform = '' }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [ref, strength])
}

export default function Hero() {
  const cta = useRef(null)
  useMagnetic(cta)

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div>
          <p className="label hero-eyebrow rise" style={{ '--d': 0 }}>Software developer, CS undergrad at IET DAVV</p>
          <h1 id="hero-title" className="hero-name">
            <span className="line"><span style={{ '--d': 80 }}>Kshitiz</span></span>
            <span className="line"><span style={{ '--d': 160 }}>Kumar</span></span>
          </h1>
          <p className="lead hero-sub rise" style={{ '--d': 320 }}>
            I build data-heavy software: <strong>fund research tools at Equinext</strong>, and a money-mule
            tracing engine that <strong>won Void Hacks 8.0</strong>.
          </p>
          <div className="hero-ctas rise" style={{ '--d': 420 }}>
            <a ref={cta} href="#work" className="btn btn-primary">
              View work <ArrowDown className="arrow-d" size={16} aria-hidden="true" />
            </a>
            <a href={links.resume} className="btn" target="_blank" rel="noreferrer">
              <FileText size={16} aria-hidden="true" /> Resume
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <a href={links.github} className="icon-btn" target="_blank" rel="noreferrer" aria-label="GitHub profile" data-tip="GitHub">
              <GithubLogo size={20} aria-hidden="true" />
            </a>
            <a href={links.linkedin} className="icon-btn" target="_blank" rel="noreferrer" aria-label="LinkedIn profile" data-tip="LinkedIn">
              <LinkedinLogo size={20} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="status rise" style={{ '--d': 520 }}>
          <div className="status-head">
            <span className="label">Currently</span>
            <span className="label">2026</span>
          </div>
          <ul>
            {status.map((s) => (
              <li key={s.org}>
                <a href={s.href}>
                  <span className={`status-tag${s.award ? ' award' : ''}`}>
                    {s.award && <Trophy size={12} aria-hidden="true" />}
                    {s.tag}
                  </span>
                  <span className="status-text">
                    <span className="status-role">{s.role}</span>
                    <span className="status-org">{s.org}</span>
                  </span>
                  <ArrowRight className="go" size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
