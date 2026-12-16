import { moreHead, moreProjects, partsHead, sketchTag } from '../content/more.js'
import { CaseArrow, Crops, ExtArrow } from './marks.jsx'
import SecHead from './SecHead.jsx'
import '../styles/more.css'

// 03 Also built: a parts list. Each row: number and figure | a plate (a screenshot, or a drawn
// sketch for projects without one) | name and what it does | links.
//
// Guide line: the line crosses back from the right margin in the gap above the section
// (SecHead approach), drops to the section's dot, then runs down the left margin past the list.
// Perch 6 is the list's top rule; its right end has the room above it.

function PartLink({ link, project }) {
  const external = !link.href.startsWith('#')
  return (
    <a className="ul-link" href={link.href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
      {link.label}
      <span className="visually-hidden">{`, ${project}${external ? ' (opens in a new tab)' : ''}`}</span>
      {external ? <ExtArrow /> : <CaseArrow />}
    </a>
  )
}

// Drawn plates: what the project's screen does, as a line drawing.
const SKETCHES = {
  arcadia: (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" focusable="false">
      <path className="hl" d="M0 24H320" /><path className="ht" d="M14 12H74M250 12H306" />
      <path className="hl" d="M24 66H196M24 91H196M24 116H196" strokeDasharray="2 4" />
      <path d="M20 40V141H198" />
      <polyline points="26,122 46,113 68,117 90,98 112,102 134,84 156,90 178,66 194,60" strokeWidth="1.5" />
      <text x="26" y="38">P&amp;L</text>
      <circle cx="258" cy="88" r="34" strokeWidth="11" strokeDasharray="96 118" />
      <circle cx="258" cy="88" r="34" strokeWidth="11" stroke="rgba(22,24,28,.42)" strokeDasharray="68 146" strokeDashoffset="-98" />
      <circle cx="258" cy="88" r="34" strokeWidth="11" stroke="rgba(22,24,28,.16)" strokeDasharray="44 170" strokeDashoffset="-168" />
      <path className="hl" d="M20 160H240M20 174H240M20 188H240" />
      <rect x="262" y="160" width="40" height="18" /><text x="270" y="172">CSV</text>
    </svg>
  ),
  net: (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" focusable="false">
      <rect x="22" y="34" width="84" height="44" /><text x="36" y="60">ping</text>
      <rect x="214" y="34" width="84" height="44" className="hl" />
      <path d="M106 48H210M204 44.5 210 48 204 51.5" />
      <path d="M214 66H110M116 62.5 110 66 116 69.5" strokeDasharray="4 3" />
      <text x="140" y="42">ICMP</text>
      <path className="hl" d="M124 84V94M196 84V94M124 89H196" /><text x="148" y="104">RTT</text>
      <rect x="22" y="122" width="84" height="22" /><text x="34" y="137">HTTP/1.1</text>
      <rect x="22" y="144" width="84" height="22" /><text x="52" y="159">TCP</text>
      <rect x="214" y="122" width="84" height="44" className="hl" />
      <path d="M106 140H210M204 136.5 210 140 204 143.5" />
      <path d="M214 152H110M116 148.5 110 152 116 155.5" strokeDasharray="4 3" />
    </svg>
  ),
}

function Plate({ p }) {
  if (p.img) {
    return (
      <div className="thumb">
        <div className="frame-img" data-reveal="wipe">
          <img
            src={`/img/${p.img.base}-640.webp`}
            srcSet={`/img/${p.img.base}-640.webp 640w, /img/${p.img.base}-1200.webp 1200w`}
            sizes="(max-width: 899px) min(420px, 100vw - 40px), 312px"
            width="640"
            height="400"
            alt={p.img.alt}
            loading="lazy"
            decoding="async"
          />
        </div>
        <Crops />
      </div>
    )
  }
  return (
    <div className="thumb sketch" aria-hidden="true">
      {SKETCHES[p.sketch]}
      <Crops />
      <span className="sk-tag">{sketchTag}</span>
    </div>
  )
}

export default function AlsoBuilt() {
  return (
    <section id="also" className="sec also" aria-labelledby="also-title">
      <div className="wrap">
        <SecHead head={moreHead} titleId="also-title" approach />
        <div className="parts" data-perch="also-parts" data-perch-kind="edge" data-gesture="none">
          <p className="g12 parts-h" aria-hidden="true">
            {partsHead.map((h) => <span key={h}>{h}</span>)}
          </p>
          <ol>
            {moreProjects.map((p) => (
              <li key={p.id} className="g12 part">
                <p className="pt-no"><span className="idx">{p.no}</span><span className="fig-n">{p.fig}</span></p>
                <div className="pt-fig"><Plate p={p} /></div>
                <div className="pt-text">
                  <h3 className="pt-name">{p.name}</h3>
                  <p className="pt-desc">{p.desc}</p>
                </div>
                <p className="pt-links">
                  {p.links.map((l) => <PartLink key={l.href} link={l} project={p.name} />)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
