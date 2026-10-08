import { useRef, useState } from 'react'
import { award } from '../data.js'
import { Trophy } from './icons.jsx'

function Gallery() {
  const [current, setCurrent] = useState(0)
  const tabs = useRef([])
  const shots = award.shots

  // Arrow keys move between tabs (WAI-ARIA tabs pattern, automatic activation).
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
    <div className="gallery" data-reveal>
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
            {s.label}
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
              sizes="(max-width: 1240px) 92vw, 1140px"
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
  )
}

export default function Award() {
  return (
    <section id="award" className="section" aria-labelledby="award-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <span className="idx">03</span>
          <span className="label">What I've achieved</span>
        </div>

        <div className="award-band">
          <p className="award-place" data-reveal aria-hidden="true">1<sup>st</sup></p>
          <div data-reveal style={{ '--i': 1 }}>
            <p className="award-title label"><Trophy size={14} aria-hidden="true" /> 1st Place, winner</p>
            <h2 id="award-title" className="award-event">
              <span className="visually-hidden">1st place at </span>{award.event}, {award.year}
            </h2>
            <dl className="award-facts">
              {award.facts.map(([k, v]) => (
                <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        <div className="case">
          <aside className="case-aside" data-reveal>
            <span className="label">The winning project</span>
            <h3 className="case-name" style={{ marginTop: '0.75rem' }}>{award.project}</h3>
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
            <div className="case-block" data-reveal>
              <h4 className="label">How it works</h4>
              <ol className="decisions">
                {award.decisions.map((d, i) => (
                  <li key={d.title} className="decision">
                    <span className="n">{String(i + 1).padStart(2, '0')}</span>
                    <h5>{d.title}</h5>
                    <p>{d.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <ul className="results" aria-label="Measured results">
          {award.results.map((r, i) => (
            <li key={r.value} className="result" data-reveal style={{ '--i': i }}>
              <span className="result-value">{r.value}</span>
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
