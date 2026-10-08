import { experience } from '../data.js'
import { ArrowUpRight } from './icons.jsx'

export default function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <span className="idx">02</span>
          <span className="label">What I'm doing now</span>
        </div>
        <h2 id="experience-title" className="h2" data-reveal style={{ marginBottom: 'clamp(3rem, 6vw, 4.5rem)', maxWidth: '18ch' }}>
          Shipping in fintech, with EPAM next.
        </h2>

        <ol className="timeline">
          <li className="timeline-fill" role="presentation" aria-hidden="true" />
          {experience.map((job, i) => (
            <li key={job.org} className={`job${job.upcoming ? ' upcoming' : ''}`} data-reveal style={{ '--i': i }}>
              <div className="job-when">
                <span className="label">{job.period}</span>
              </div>
              <div className="job-body">
                <div className="job-top">
                  <h3 className="job-role">{job.role}</h3>
                  {job.upcoming && <span className="pill-upcoming">Incoming</span>}
                </div>
                <p className="job-org">
                  {job.orgHref
                    ? <a className="link ext" href={job.orgHref} target="_blank" rel="noreferrer">{job.org}<ArrowUpRight size={14} aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a>
                    : job.org}
                </p>
                <p className="job-summary">{job.summary}</p>
                {job.work && (
                  <>
                    <h4 className="label" style={{ marginTop: '1.75rem' }}>Selected work</h4>
                    <ul className="job-work">
                      {job.work.map((w) => <li key={w}>{w}</li>)}
                    </ul>
                  </>
                )}
                {(job.tech || job.note) && (
                  <div className="job-meta">
                    {job.tech && (
                      <ul className="chip-list" aria-label="Technologies">
                        {job.tech.map((t) => <li key={t} className="chip">{t}</li>)}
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
