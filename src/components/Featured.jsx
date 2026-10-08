import { award, featured } from '../data.js'
import { ArrowRight, Trophy } from './icons.jsx'
import { CountUp, SplitWords } from './motion.jsx'
import Story from './Story.jsx'
import MoneyFlow from './MoneyFlow.jsx'

function Badge() {
  return (
    <div className="badge" aria-hidden="true">
      <svg className="ring" viewBox="0 0 100 100">
        <defs><path id="ring-path" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
        <text><textPath href="#ring-path" textLength="236" lengthAdjust="spacing">1st Prize · Void Hacks 8.0 · 2026 · </textPath></text>
      </svg>
      <span className="badge-core"><Trophy size={28} /></span>
    </div>
  )
}

export default function Featured() {
  const f = featured
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="container">
        <div className="section-top">
          <div className="section-head" data-reveal><span className="idx">01</span><span className="label">Featured work</span></div>
          <h2 id="work-title" className="h2" data-reveal="words"><SplitWords text="A fraud-tracing engine, built in 36 hours." /></h2>
        </div>

        <div className="award-block" data-reveal>
          <div className="award-grid">
            <p className="award-place" aria-hidden="true">1<sup>st</sup></p>
            <div>
              <p className="label">1st Prize · Void Hacks 8.0 · 2026</p>
              <h3 className="award-event">Winner, with Abhedya-Chakra.</h3>
              <dl className="award-facts">
                {award.facts.map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </div>
            <Badge />
          </div>
        </div>

        <article className="featured" data-reveal>
          <a className="featured-media" href="#case/abhedya" tabIndex={-1} aria-hidden="true" data-reveal="clip">
            <img
              data-case="abhedya"
              src="/img/abhedya-dashboard-1600.webp"
              srcSet="/img/abhedya-dashboard-800.webp 800w, /img/abhedya-dashboard-1600.webp 1600w"
              sizes="(max-width: 1080px) 92vw, 680px"
              width="1600"
              height="713"
              alt=""
              loading="lazy"
              decoding="async"
            />
          </a>
          <div className="featured-body">
            <div>
              <span className="featured-award"><Trophy size={11} /> {f.award}</span>
              <h3 className="featured-name" style={{ marginTop: '0.75rem' }}>{f.name}</h3>
              <p className="featured-value">{f.value}</p>
            </div>
            <dl className="facts-list">
              <div><dt className="label">My role</dt><dd><strong>{f.role}</strong></dd></div>
              <div><dt className="label">The problem</dt><dd>{f.problem}</dd></div>
              <div><dt className="label">The engineering</dt><dd>{f.engineering}</dd></div>
            </dl>
            <ul className="chip-list" aria-label="Stack">
              {f.stack.map((t) => <li key={t} className="chip">{t}</li>)}
            </ul>
            <div className="card-actions">
              <a className="btn btn-primary" href="#case/abhedya">Read the case study <ArrowRight className="arrow-r" size={16} /></a>
              <a className="btn" href="#engineering">See the pipeline</a>
            </div>
          </div>
        </article>
      </div>

      <Story />

      <div className="container">
        <ul className="results" aria-label="Measured results">
          {award.results.map((r, i) => (
            <li key={r.label} className="result spot" data-reveal style={{ '--i': i }}>
              <span className="result-value"><CountUp value={r.value} /></span>
              <span className="result-label">{r.label}</span>
            </li>
          ))}
        </ul>
        <MoneyFlow />
      </div>
    </section>
  )
}
