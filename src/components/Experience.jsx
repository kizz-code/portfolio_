import { experience } from '../data.js'
import { ArrowUpRight } from './icons.jsx'
import { SplitWords } from './motion.jsx'

export default function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="container">
        <div className="section-top">
          <div className="section-head" data-reveal><span className="idx">02</span><span className="label">Experience</span></div>
          <h2 id="experience-title" className="h2" data-reveal="words"><SplitWords text="Shipping on a live fintech product." /></h2>
        </div>

        <ol className="timeline">
          <li className="timeline-fill" role="presentation" aria-hidden="true" />
          {experience.map((job, i) => (
            <li key={job.org} className={`job${job.upcoming ? ' upcoming' : ''}`} data-reveal style={{ '--i': i }}>
              <div className="job-when"><span className="label">{job.period}</span></div>
              <div className="job-card spot">
                <div className="job-top">
                  <h3 className="job-role">{job.role}</h3>
                  {job.upcoming && <span className="pill-upcoming">Incoming</span>}
                </div>
                <p className="job-org">
                  {job.orgHref
                    ? <a className="link ext" href={job.orgHref} target="_blank" rel="noreferrer">{job.org}<ArrowUpRight size={14} /><span className="visually-hidden"> (opens in a new tab)</span></a>
                    : job.org}
                  {job.place && <span className="muted">, {job.place}</span>}
                </p>
                <p className="job-summary">{job.summary}</p>
                {job.points && (
                  <dl className="job-points">
                    {job.points.map((p) => (
                      <div key={p.k}><dt className="label">{p.k}</dt><dd>{p.v}</dd></div>
                    ))}
                  </dl>
                )}
                {(job.stack || job.note) && (
                  <div className="job-foot">
                    {job.stack && (
                      <ul className="chip-list" aria-label="Stack">
                        {job.stack.map((t) => <li key={t} className="chip">{t}</li>)}
                      </ul>
                    )}
                    {job.note && <p className="job-note">{job.note}</p>}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
