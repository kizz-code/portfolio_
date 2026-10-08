import { featured } from '../data.js'
import { ArrowRight, Trophy } from './icons.jsx'

export default function Featured() {
  const f = featured
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="container">
        <div className="section-top" data-reveal>
          <div className="section-head"><span className="idx">01</span><span className="label">Featured work</span></div>
          <h2 id="work-title" className="h2">A fraud-tracing engine, built in 36 hours.</h2>
        </div>

        <article className="featured" data-reveal>
          <a className="featured-media" href="#case/abhedya" tabIndex={-1} aria-hidden="true" data-reveal="clip">
            <img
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
              <div><dt className="label">Result</dt><dd>{f.result}</dd></div>
            </dl>
            <ul className="chip-list" aria-label="Stack">
              {f.stack.map((t) => <li key={t} className="chip">{t}</li>)}
            </ul>
            <div className="card-actions">
              <a className="btn btn-primary" href="#case/abhedya">Read the case study <ArrowRight className="arrow-r" size={16} /></a>
              <a className="btn" href="#engineering">See the architecture</a>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
