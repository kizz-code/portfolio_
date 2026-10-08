import { projects, moreProjects } from '../data.js'
import { ArrowUpRight, GithubLogo } from './icons.jsx'
import { SplitWords } from './motion.jsx'

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

// Cards stick and stack while scrolling. Each card exposes a named view timeline
// (--c1, --c2, ...) and the card before it recedes as the next one slides over it.
function StackCard({ p, i, last }) {
  return (
    <article
      className="stack-card"
      style={{
        '--i': i,
        viewTimelineName: `--c${i + 1}`,
        animationTimeline: last ? undefined : `--c${i + 2}`,
      }}
    >
      <a className="card-media" href={p.live} target="_blank" rel="noreferrer" aria-label={`Open the ${p.name} live demo (opens in a new tab)`} data-reveal="clip">
        <img
          src={`/img/${p.img}-1200.webp`}
          srcSet={`/img/${p.img}-640.webp 640w, /img/${p.img}-1200.webp 1200w`}
          sizes="(max-width: 900px) 92vw, 700px"
          width="1200"
          height="750"
          alt={`${p.name} screenshot`}
          loading="lazy"
          decoding="async"
        />
        <span className="open" aria-hidden="true">Open live demo <ArrowUpRight size={14} /></span>
      </a>
      <div className="card-body">
        <div>
          <span className="card-num">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="card-name">{p.name}</h3>
          <p className="card-kind">{p.kind}</p>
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
            Live demo <ArrowUpRight className="arrow-ur" size={15} /><NewTab />
          </a>
          <a className="btn" href={p.repo} target="_blank" rel="noreferrer">
            <GithubLogo size={16} /> Code<NewTab />
          </a>
          {p.repo2 && (
            <a className="btn" href={p.repo2.href} target="_blank" rel="noreferrer">
              <GithubLogo size={16} /> {p.repo2.label}<NewTab />
            </a>
          )}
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
        <h2 id="work-title" className="h2" data-reveal="words">
          <SplitWords text="Side projects, built end to end." />
        </h2>

        <div className="stack">
          {projects.map((p, i) => <StackCard key={p.name} p={p} i={i} last={i === projects.length - 1} />)}
        </div>

        <ul className="index" aria-label="More projects">
          {moreProjects.map((p, i) => (
            <li key={p.name} className="spot" data-reveal style={{ '--i': i }}>
              <div className="index-head">
                <h3 className="index-name">{p.name}</h3>
                <span className="index-kind">{p.kind}</span>
              </div>
              <p className="index-desc">{p.desc}</p>
              <span className="index-tech">{p.tech}</span>
              <div className="index-links">
                {p.links.length
                  ? p.links.map((l) => (
                      <a key={l.href} className="link ext" href={l.href} target="_blank" rel="noreferrer">
                        {l.label}<ArrowUpRight size={13} /><NewTab />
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
