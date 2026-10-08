import { moreProjects, projects } from '../data.js'
import { ArrowRight, ArrowUpRight, GithubLogo } from './icons.jsx'
import { SplitWords } from './motion.jsx'

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

// Cards stick and stack while scrolling. Each card exposes a named view timeline
// (--c1, --c2, ...) and the card before it recedes as the next one slides over it.
function Card({ p, i, last }) {
  return (
    <article
      className="stack-card"
      style={{ '--i': i, viewTimelineName: `--c${i + 1}`, animationTimeline: last ? undefined : `--c${i + 2}` }}
    >
      <a className="card-media" href={p.live} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" data-reveal="clip">
        <img
          src={`/img/${p.img}-1200.webp`}
          srcSet={`/img/${p.img}-640.webp 640w, /img/${p.img}-1200.webp 1200w`}
          sizes="(max-width: 860px) 92vw, 580px"
          width="1200"
          height="750"
          alt=""
          loading="lazy"
          decoding="async"
          data-case={p.caseStudy ? p.id : undefined}
        />
        <span className="open">Open live demo <ArrowUpRight size={14} /></span>
      </a>
      <div className="card-body">
        <div>
          <h3 className="card-name">{p.name}</h3>
          <p className="card-value">{p.value}</p>
        </div>
        <dl className="facts-list">
          <div><dt className="label">My role</dt><dd>{p.role}</dd></div>
          <div><dt className="label">The engineering</dt><dd>{p.engineering}</dd></div>
          <div><dt className="label">Result</dt><dd>{p.result}</dd></div>
        </dl>
        <ul className="chip-list" aria-label="Stack">
          {p.stack.map((t) => <li key={t} className="chip">{t}</li>)}
        </ul>
        <div className="card-actions">
          {p.caseStudy && (
            <a className="btn btn-sm btn-primary" href={`#case/${p.id}`}>Case study <ArrowRight className="arrow-r" size={15} /></a>
          )}
          <a className={`btn btn-sm${p.caseStudy ? '' : ' btn-primary'}`} href={p.live} target="_blank" rel="noreferrer">
            Live demo <ArrowUpRight className="arrow-ur" size={15} /><NewTab />
          </a>
          {p.repos.map((r) => (
            <a key={r.href} className="btn btn-sm" href={r.href} target="_blank" rel="noreferrer">
              <GithubLogo size={15} /> {r.label}<NewTab />
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <div className="section-top">
          <div className="section-head" data-reveal><span className="idx">03</span><span className="label">Selected projects</span></div>
          <h2 id="projects-title" className="h2" data-reveal="words"><SplitWords text="Shipped end to end, and live." /></h2>
        </div>

        <div className="stack">
          {projects.map((p, i) => <Card key={p.id} p={p} i={i} last={i === projects.length - 1} />)}
        </div>

        <ul id="more" className="more" aria-label="More projects">
          {moreProjects.map((p, i) => (
            <li key={p.name} className="spot" data-reveal style={{ '--i': i }}>
              <div>
                <h3 className="more-name">{p.name}</h3>
                <p className="more-kind">{p.kind}</p>
              </div>
              <p className="more-desc">{p.desc}</p>
              <div className="more-links">
                {p.links.map((l) => {
                  const external = l.href.startsWith('http')
                  return (
                    <a key={l.href} className="link ext" href={l.href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                      {l.label}{external ? <ArrowUpRight size={13} /> : <ArrowRight size={13} />}{external && <NewTab />}
                    </a>
                  )
                })}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
