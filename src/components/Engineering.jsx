import { useEffect, useRef, useState } from 'react'
import { skills, systems } from '../data.js'
import { SplitWords } from './motion.jsx'

// A pipeline diagram you can step through: each stage is a button, and the
// panel below explains what happens there. Arrow keys move between stages.
function Diagram() {
  const [sys, setSys] = useState(0)
  const [node, setNode] = useState(0)
  const nodeRefs = useRef([])
  const s = systems[sys]
  const n = s.nodes[node]

  const [running, setRunning] = useState(false)

  // "Run the pipeline": step through every stage, then stop on the last one.
  useEffect(() => {
    if (!running) return
    if (node >= s.nodes.length - 1) { setRunning(false); return }
    const id = setTimeout(() => setNode((v) => v + 1), 1700)
    return () => clearTimeout(id)
  }, [running, node, s.nodes.length])

  const run = () => { if (running) { setRunning(false); return } setNode(0); setRunning(true) }
  const pickSystem = (i) => { setRunning(false); setSys(i); setNode(0) }
  const onKey = (e) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    setRunning(false)
    const next = (node + dir + s.nodes.length) % s.nodes.length
    setNode(next)
    nodeRefs.current[next]?.focus()
  }

  return (
    <div data-reveal>
      <div className="diagram-bar">
      <div className="sys-tabs" role="tablist" aria-label="System" style={{ marginBottom: 0 }}>
        {systems.map((x, i) => (
          <button key={x.id} type="button" role="tab" id={`sys-${x.id}`} aria-selected={i === sys} aria-controls="sys-panel" onClick={() => pickSystem(i)}>
            {x.label}
          </button>
        ))}
      </div>
        <button type="button" className="btn run-btn" aria-pressed={running} onClick={run}>
          <span className="dot" aria-hidden="true" /> {running ? 'Stop' : 'Run the pipeline'}
        </button>
      </div>
      <div id="sys-panel" role="tabpanel" aria-labelledby={`sys-${s.id}`} className="diagram">
        <ol className="flow" aria-label={`${s.label} pipeline`} onKeyDown={onKey}>
          {s.nodes.map((x, i) => (
            <li key={x.t} className={i < node ? 'passed' : i === node ? 'current' : undefined}>
              <button
                ref={(el) => { nodeRefs.current[i] = el }}
                type="button"
                className={`node${i < node ? ' passed' : ''}`}
                aria-pressed={i === node}
                aria-controls="node-detail"
                onClick={() => { setRunning(false); setNode(i) }}
              >
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span className="t">{x.t}</span>
                <span className="s">{x.s}</span>
              </button>
              {/* Narrow screens show the explanation right under the tapped stage. */}
              {i === node && <p className="node-inline swap" key={`${sys}-${node}`}>{x.d}</p>}
            </li>
          ))}
        </ol>
        <div id="node-detail" className="node-detail" aria-live="polite">
          <div key={`${sys}-${node}`} className="swap">
            <h3>{String(node + 1).padStart(2, '0')} · {n.t}</h3>
            <p>{n.d}</p>
          </div>
        </div>
        <div className="run-progress" aria-hidden="true"><span style={{ '--p': (node + 1) / s.nodes.length }} /></div>
        <p className="diagram-cap">{s.caption}</p>
      </div>
    </div>
  )
}

export default function Engineering() {
  return (
    <section id="engineering" className="section" aria-labelledby="engineering-title">
      <div className="container">
        <div className="section-top">
          <div className="section-head" data-reveal><span className="idx">04</span><span className="label">Engineering depth</span></div>
          <h2 id="engineering-title" className="h2" data-reveal="words"><SplitWords text="How the systems are put together." /></h2>
          <p className="section-intro" data-reveal>Run the pipeline, or click through each stage. The diagrams show the real data paths, from raw input to the screen.</p>
        </div>

        <Diagram />

        <div className="skills">
          {skills.map((g, gi) => (
            <div key={g.group} className="skill-group spot" data-reveal style={{ '--i': gi % 3 }}>
              <h3 className="label">{g.group}</h3>
              <ul>
                {g.items.map(([name, uses]) => (
                  <li key={name}>
                    <span className="skill-name">{name}</span>
                    <span className="skill-uses">
                      Used in{' '}
                      {uses.map(([label, href], i) => {
                        const external = href.startsWith('http')
                        return (
                          <span key={label}>
                            {i > 0 && ', '}
                            <a className="link" href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{label}</a>
                          </span>
                        )
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
