import { achievements } from '../data.js'
import { ArrowRight, ArrowUpRight } from './icons.jsx'
import { SplitWords } from './motion.jsx'

export default function Achievements() {
  return (
    <section id="achievements" className="section" aria-labelledby="achievements-title">
      <div className="container">
        <div className="section-top">
          <div className="section-head" data-reveal><span className="idx">05</span><span className="label">Achievements</span></div>
          <h2 id="achievements-title" className="h2" data-reveal="words"><SplitWords text="Recognition, and the work behind it." /></h2>
        </div>
        <ul className="achievements">
          {achievements.map((a, i) => (
            <li key={a.title} className="achievement spot" data-reveal style={{ '--i': i % 2 }}>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
              {a.href && (
                <a className="link ext" href={a.href} {...(a.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                  {a.cta}{a.external ? <ArrowUpRight size={13} /> : <ArrowRight size={13} />}
                  {a.external && <span className="visually-hidden"> (opens in a new tab)</span>}
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
