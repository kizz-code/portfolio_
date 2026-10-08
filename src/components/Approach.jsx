import { principles, toolkit } from '../data.js'

export default function Approach() {
  return (
    <section id="approach" className="section" aria-labelledby="approach-title">
      <div className="container">
        <div className="section-head" data-reveal>
          <span className="idx">05</span>
          <span className="label">How I think</span>
        </div>
        <h2 id="approach-title" className="h2" data-reveal style={{ marginBottom: 'clamp(2.5rem, 5vw, 4rem)', maxWidth: '22ch' }}>
          Four habits, and where they show up.
        </h2>

        <ol className="principles">
          {principles.map((p, i) => (
            <li key={p.title} className="principle" data-reveal style={{ '--i': i % 2 }}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h3">{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ol>

        <dl className="toolkit" data-reveal aria-label="Toolkit">
          {toolkit.map(([k, v]) => (
            <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}
