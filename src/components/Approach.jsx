import { principles, toolkit } from '../data.js'
import { SplitWords } from './motion.jsx'

export default function Approach() {
  return (
    <section id="approach" className="section" aria-labelledby="approach-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <span className="idx">05</span>
          <span className="label">How I think</span>
        </div>
        <h2 id="approach-title" className="h2" data-reveal="words">
          <SplitWords text="Four habits, and where they show up." />
        </h2>

        <ol className="principles">
          {principles.map((p, i) => (
            <li key={p.title} className="principle spot" data-reveal style={{ '--i': i % 2 }}>
              <span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h3">{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ol>

        <dl className="toolkit" aria-label="Toolkit">
          {toolkit.map(([k, v], i) => (
            <div key={k} className="spot" data-reveal style={{ '--i': i }}><dt className="label">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}
