import { projects, moreProjects } from '../data.js'
import { ArrowUpRight, GithubLogo } from './icons.jsx'

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

function ProjectCard({ p, i }) {
  return (
    <article className="card" data-reveal style={{ '--i': i }}>
      <a className="card-media" href={p.live} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
        <img
          src={`/img/${p.img}-1200.webp`}
          srcSet={`/img/${p.img}-640.webp 640w, /img/${p.img}-1200.webp 1200w`}
          sizes="(max-width: 860px) 92vw, 640px"
          width="1200"
          height="750"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </a>
      <div className="card-body">
        <div className="card-head">
          <h3 className="card-name">{p.name}</h3>
          <span className="label">{p.kind}</span>
        </div>
        <dl>
          <div><dt className="label">Problem</dt><dd>{p.problem}</dd></div>
          <div><dt className="label">What I built</dt><dd>{p.built}</dd></div>
          <div><dt className="label">Decision</dt><dd>{p.decision}</dd></div>
        </dl>
        <ul className="chip-list" aria-label="Technologies">
          {p.tech.map((t) => <li key={t} className="chip">{t}</li>)}
        </ul>
        <div className="card-links">
          <a className="btn btn-primary" href={p.live} target="_blank" rel="noreferrer">
            Live demo <ArrowUpRight className="arrow-ur" size={15} aria-hidden="true" /><NewTab />
          </a>
          <a className="btn" href={p.repo} target="_blank" rel="noreferrer">
            <GithubLogo size={16} aria-hidden="true" /> Code<NewTab />
          </a>
        </div>
      </div>
    </article>
  )
}

export default function Work() {
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <span className="idx">04</span>
          <span className="label">What I've built</span>
        </div>
        <h2 id="work-title" className="h2" data-reveal style={{ marginBottom: 'clamp(2.5rem, 5vw, 4rem)', maxWidth: '20ch' }}>
          Side projects, live and open source.
        </h2>

        <div className="work-grid">
          {projects.map((p, i) => <ProjectCard key={p.name} p={p} i={i} />)}
        </div>

        <ul className="index" aria-label="More projects">
          {moreProjects.map((p) => (
            <li key={p.name} data-reveal>
              <div>
                <h3 className="index-name">{p.name}</h3>
                <span className="index-kind">{p.kind}</span>
              </div>
              <p className="index-desc">
                {p.desc}
                <span className="index-tech">{p.tech}</span>
              </p>
              <div className="index-links">
                {p.links.length
                  ? p.links.map((l) => (
                      <a key={l.href} className="link ext" href={l.href} target="_blank" rel="noreferrer">
                        {l.label}<ArrowUpRight size={13} aria-hidden="true" /><NewTab />
                      </a>
                    ))
                  : <span className="none">No public repo</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
