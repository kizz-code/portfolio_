import { useState } from 'react'
import { heroShots, links, proof } from '../data.js'
import { ArrowDown, ArrowUpRight, FileText, Trophy } from './icons.jsx'

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

// The hero's visual is a real product: Abhedya-Chakra's officer UI.
// Visitors switch screens themselves; nothing auto-rotates.
function ProductView() {
  const [current, setCurrent] = useState(0)
  const shot = heroShots[current]
  return (
    <figure className="enter" style={{ '--d': 200 }}>
      <a className="browser" href="#case/abhedya" style={{ display: 'block' }}>
        <span className="visually-hidden">Open the Abhedya-Chakra case study</span>
        <div className="browser-bar" aria-hidden="true">
          <span className="browser-dots"><i /><i /><i /></span>
          <span className="browser-title">abhedya-chakra / {shot.label.toLowerCase()}</span>
        </div>
        <div className="browser-view">
          {heroShots.map((s, i) => (
            <img
              key={s.key}
              className={i === current ? 'active' : undefined}
              src={`/img/abhedya-${s.key}-800.webp`}
              srcSet={`/img/abhedya-${s.key}-800.webp 800w, /img/abhedya-${s.key}-1600.webp 1600w`}
              sizes="(max-width: 860px) 92vw, 640px"
              width="800"
              height="357"
              alt={i === current ? s.alt : ''}
              decoding="async"
              fetchpriority={i === 0 ? 'high' : undefined}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          ))}
        </div>
      </a>
      <figcaption className="hero-visual-foot">
        <span className="hero-visual-cap"><strong>Abhedya-Chakra</strong>, 1st Prize at Void Hacks 8.0</span>
        <span className="shot-tabs" role="group" aria-label="Choose a screen">
          {heroShots.map((s, i) => (
            <button key={s.key} type="button" aria-pressed={i === current} onClick={() => setCurrent(i)}>{s.label}</button>
          ))}
        </span>
      </figcaption>
    </figure>
  )
}

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-grid">
          <div>
            <p className="label hero-eyebrow enter">Kshitiz Kumar · Software engineer</p>
            <h1 id="hero-title" className="hero-title enter" style={{ '--d': 60 }}>
              I build products from <em>interface to backend</em>.
            </h1>
            <p className="hero-sub enter" style={{ '--d': 120 }}>
              I'm Kshitiz, a 4th-year CS student at IET DAVV. I ship analytics features on a <strong>live fintech
              platform at Equinext</strong>, and I built the money-mule tracing engine that <strong>won Void Hacks 8.0</strong>.
            </p>
            <div className="hero-ctas enter" style={{ '--d': 180 }}>
              <a href="#work" className="btn btn-primary">
                View selected work <ArrowDown className="arrow-d" size={16} />
              </a>
              <a href={links.resume} className="btn" download="Kshitiz_Kumar_Resume.pdf">
                <FileText size={16} /> Download résumé
              </a>
            </div>
            <p className="hero-secondary enter" style={{ '--d': 220 }}>
              <a className="link ext" href={links.resume} target="_blank" rel="noreferrer">View résumé<ArrowUpRight size={14} /><NewTab /></a>
              <a className="link ext" href={links.github} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={14} /><NewTab /></a>
              <a className="link ext" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn<ArrowUpRight size={14} /><NewTab /></a>
            </p>
          </div>
          <ProductView />
        </div>

        <ul className="proof" aria-label="At a glance">
          {proof.map((p, i) => (
            <li key={p.title} className="enter" style={{ '--d': 260 + i * 40 }}>
              <a href={p.href}>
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
