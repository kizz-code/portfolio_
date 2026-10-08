import { useEffect, useRef, useState } from 'react'
import { award } from '../data.js'
import { Trophy } from './icons.jsx'
import { CountUp, SplitWords } from './motion.jsx'

// Screens auto-advance: the active tab's progress bar is a CSS animation, and its
// animationend moves to the next screen. Hover, focus or leaving the viewport pauses it.
function Gallery() {
  const [current, setCurrent] = useState(0)
  const [offscreen, setOffscreen] = useState(true)
  const tabs = useRef([])
  const root = useRef(null)
  const shots = award.shots

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.35 })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  const onKey = (e) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const jump = e.key === 'Home' ? 0 : e.key === 'End' ? shots.length - 1 : null
    if (!dir && jump === null) return
    e.preventDefault()
    const next = jump ?? (current + dir + shots.length) % shots.length
    setCurrent(next)
    tabs.current[next]?.focus()
  }

  return (
    // The reveal class lives on a wrapper: React owns this element's className.
    <div data-reveal>
    <div ref={root} className={`gallery${offscreen ? ' paused' : ''}`}>
      <div className="tabs" role="tablist" aria-label="Abhedya-Chakra screens" onKeyDown={onKey}>
        {shots.map((s, i) => (
          <button
            key={s.key}
            ref={(el) => { tabs.current[i] = el }}
            type="button"
            role="tab"
            id={`shot-tab-${s.key}`}
            aria-selected={current === i}
            aria-controls="shot-panel"
            tabIndex={current === i ? 0 : -1}
            className="tab"
            onClick={() => setCurrent(i)}
          >
            <span className="tab-bar" aria-hidden="true" onAnimationEnd={() => setCurrent((c) => (c + 1) % shots.length)} />
            <span className="tab-label">{s.label}</span>
          </button>
        ))}
      </div>
      <div id="shot-panel" role="tabpanel" aria-labelledby={`shot-tab-${shots[current].key}`}>
        <div className="frame">
          {shots.map((s, i) => (
            <img
              key={s.key}
              className={current === i ? 'active' : undefined}
              src={`/img/abhedya-${s.key}-1600.webp`}
              srcSet={`/img/abhedya-${s.key}-800.webp 800w, /img/abhedya-${s.key}-1600.webp 1600w`}
              sizes="(max-width: 1280px) 92vw, 1180px"
              width="1600"
              height="713"
              alt={current === i ? s.alt : ''}
              aria-hidden={current === i ? undefined : 'true'}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
        <p className="frame-caption">{shots[current].alt}</p>
      </div>
    </div>
    </div>
  )
}

function Badge() {
  return (
    <div className="badge" aria-hidden="true">
      <svg className="ring" viewBox="0 0 100 100">
        <defs><path id="ring-path" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
        <text><textPath href="#ring-path" textLength="236" lengthAdjust="spacing">Winner · Void Hacks 8.0 · 2026 · </textPath></text>
      </svg>
      <span className="badge-core"><Trophy size={30} /></span>
    </div>
  )
}

export default function Award() {
  return (
    <section id="award" aria-labelledby="award-title">
      <div className="award-block" data-reveal>
        <div className="container">
          <div className="section-head">
            <span className="idx">03</span>
            <span className="label">What I've achieved</span>
          </div>
          <div className="award-grid">
            <p className="award-place" aria-hidden="true">1<sup>st</sup></p>
            <div>
              <p className="label">1st Place, winner</p>
              <h2 id="award-title" className="award-event">
                <span className="visually-hidden">1st place at </span>{award.event}, {award.year}
              </h2>
              <dl className="award-facts">
                {award.facts.map(([k, v]) => (
                  <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </div>
            <Badge />
          </div>
        </div>
      </div>

      <div className="container">
        <div className="case">
          <aside className="case-aside" data-reveal>
            <span className="label">The winning project</span>
            <h3 className="case-name">{award.project}</h3>
            <p className="case-tagline">{award.tagline}</p>
            <ul className="chip-list" aria-label="Technologies">
              {award.tech.map((t) => <li key={t} className="chip">{t}</li>)}
            </ul>
            <p className="case-private">
              The source is private. I'm happy to walk through the code and architecture in an interview.
            </p>
          </aside>

          <div className="case-blocks">
            <div className="case-block" data-reveal>
              <h4 className="label">The problem</h4>
              <p>{award.problem}</p>
            </div>
            <div className="case-block" data-reveal>
              <h4 className="label">What we built</h4>
              <p>{award.built}</p>
            </div>
            <div className="case-block" data-reveal>
              <h4 className="label">My contribution</h4>
              <p><strong>{award.role}</strong></p>
              <p style={{ marginTop: '0.5rem' }}>Team Srijan-Coders: {award.team}</p>
            </div>
            <div className="case-block">
              <h4 className="label" data-reveal>How it works</h4>
              <ol className="decisions">
                {award.decisions.map((d, i) => (
                  <li key={d.title} className="decision spot" data-reveal style={{ '--i': i % 2 }}>
                    <span className="n">{String(i + 1).padStart(2, '0')}</span>
                    <h5>{d.title}</h5>
                    <p>{d.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <h3 className="h2 results-title" data-reveal="words">
          <SplitWords text="Measured, not estimated." />
        </h3>
        <ul className="results" aria-label="Measured results">
          {award.results.map((r, i) => (
            <li key={r.value} className="result spot" data-reveal style={{ '--i': i }}>
              <span className="result-value"><CountUp value={r.value} /></span>
              <span className="result-label">{r.label}</span>
            </li>
          ))}
        </ul>
        <p className="caveat" data-reveal>{award.caveat}</p>

        <Gallery />
      </div>
    </section>
  )
}
