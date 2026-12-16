import { useCallback, useRef } from 'react'
import { links } from '../data.js'
import {
  heroActions, heroKizz, heroLead, heroLine, heroName, heroProof, heroRole, heroRuler, heroStack, heroTitleBlock,
} from '../content/hero.js'
import { useLayoutTick } from '../hooks.js'
import '../styles/hero.css'

const NewTab = () => <span className="visually-hidden"> (opens in a new tab)</span>

// First screen, set as the sheet's title area: a column ruler, the name across the full sheet
// width, then copy | the stand mini Kizz waits on | proof and the title block.
// Everything here is visible on first paint; only the ruler ticks and the proof leaders draw.
//
// Guide line: it starts at the stand (his feet), drops straight down the stand's columns to a
// ghost dot below the whole row, then sweeps into the left margin for the sign-off.
export default function Hero() {
  const nameRef = useRef(null)

  // The name is set to the full sheet width: measured at 100px, then scaled to fit.
  const fitName = useCallback(() => {
    const el = nameRef.current
    const inner = el?.firstElementChild
    if (!el || !inner) return
    el.style.fontSize = '100px'
    const w = inner.getBoundingClientRect().width
    const avail = el.clientWidth
    if (!w || !avail) { el.style.fontSize = ''; return }
    el.style.fontSize = `${Math.max(34, Math.min(200, (100 * avail / w) * 0.995)).toFixed(2)}px`
  }, [])
  useLayoutTick(fitName)

  const tb = heroTitleBlock

  return (
    <section id="top" className="hero" aria-labelledby="hero-name">
      <div className="wrap hero-wrap">
        <div className="ruler" data-reveal="draw" aria-hidden="true">
          {heroRuler.map((n, i) => <span key={n} style={{ '--i': i }}>{n}</span>)}
        </div>

        <div className="hero-body">
          <h1 id="hero-name" className="name" ref={nameRef}>
            <span className="nm"><span className="nl">{heroName[0]}</span> <span className="nl">{heroName[1]}</span></span>
          </h1>

          <div className="g12 hero-grid">
            <div className="hero-copy">
              <p className="hero-line"><strong>{heroRole}</strong> {heroLine}</p>
              <ul className="chips stack" aria-label="Stack">
                {heroStack.map((s) => <li key={s}>{s}</li>)}
              </ul>
              <div className="actions">
                <a className="btn btn-ink" href="#work">
                  {heroActions.work}
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M7 1v11M2.5 7.5 7 12l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                </a>
                <a className="btn btn-line" href={links.resume} target="_blank" rel="noopener">
                  {heroActions.resume}<span className="visually-hidden"> (PDF, opens in a new tab)</span>
                </a>
              </div>
            </div>

            <div className="hero-fig" aria-hidden="true">
              {/* Perch 1: the hero stand. He stands on the plinth's top edge and waves once. */}
              <div className="plinth" data-perch="hero-stand" data-perch-kind="stand" data-gesture="greeting">
                {/* Dot 1: his feet. The poster is his still here until the 3D figure is live. */}
                <span className="j-dot jd jd-stand hero-stand" data-scale="1.35" data-gesture="greeting" data-mouth="grin">
                  <img className="kizz-poster" src={heroKizz.src} width={heroKizz.width} height={heroKizz.height} alt="" decoding="async" fetchpriority="high" />
                </span>
                {/* Phones: the same still, standing on the plinth (kizz.css shows it at 820px and below). */}
                <img className="kizz-still hero-still" src={heroKizz.src} width={heroKizz.width} height={heroKizz.height} alt="" decoding="async" />
              </div>
            </div>

            {/* Dot 2 (ghost): below everything in the hero row, under the stand. */}
            <span className="j-dot ghost jd hero-drop" aria-hidden="true" data-scale="1" data-gesture="none" data-mouth="smile" />

            <div className="hero-side">
              <ol className="proof" data-reveal="draw" aria-label="At a glance">
                <li className="pl">
                  <p className="pl-top">
                    <span className="p-when">{heroLead.when}</span>
                    <a className="ann" href="#signoff">
                      {heroLead.tag}
                      <svg width="9" height="11" viewBox="0 0 9 11" aria-hidden="true" focusable="false"><path d="M4.5 0v9.5M1 6.5l3.5 3.5L8 6.5" /></svg>
                    </a>
                  </p>
                  <p className="pl-name">{heroLead.name}</p>
                  <p className="pl-note">{heroLead.note}</p>
                </li>
                {heroProof.map((p, i) => (
                  <li key={p.name} style={{ '--i': i }}>
                    <span className="p-when">{p.when}</span>
                    <span className="p-lead" aria-hidden="true" />
                    <span className="p-what"><b>{p.name}</b><span>{p.note}</span></span>
                  </li>
                ))}
              </ol>

              <div className="tblock">
                <p className="tb tb-w"><span className="tb-k">{tb.name[0]}</span><span className="tb-v">{tb.name[1]}</span></p>
                <p className="tb tb-w"><span className="tb-k">{tb.role[0]}</span><span className="tb-v">{tb.role[1]}</span></p>
                <p className="tb tb-w"><span className="tb-k">{tb.email}</span><a className="tb-c" href={`mailto:${links.email}`}>{links.email}</a></p>
                <p className="tb"><span className="tb-k">{tb.links}</span><a className="tb-c" href={links.linkedin} target="_blank" rel="noopener">LinkedIn<NewTab /></a></p>
                <p className="tb tb-r"><a className="tb-c" href={links.github} target="_blank" rel="noopener">GitHub<NewTab /></a></p>
                <p className="tb"><span className="tb-k">{tb.sheet[0]}</span><span className="tb-v">{tb.sheet[1]}</span></p>
                <p className="tb tb-r"><span className="tb-k">{tb.date[0]}</span><span className="tb-v">{tb.date[1]}</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
