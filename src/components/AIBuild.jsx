import { ai } from '../content/ai.js'
import { CaseArrow, Crops } from './marks.jsx'
import SecHead from './SecHead.jsx'
import '../styles/ai.css'

// 04 AI build: how mini Kizz was made | the drawn turntable he stands on (perch 7).
//
// Guide line: from the section's dot it drops to a ghost in the left margin just above the
// body, crosses to the empty column left of the stage in the gap above it, runs down that
// column to floor height, and arrives along the floor (data-in="h") at the turntable's centre,
// where he turns once. It leaves down through the stage and out to the right margin, below the
// caption, before the Path section.
//
// The caption says "drawn live" only while the live figure is on screen (html.kizz-live).
// Otherwise (phones, reduced motion, no WebGL, Save-Data, before he loads, no JS) the stage
// shows a still, and so does the caption.
export default function AIBuild() {
  const { poster, stage } = ai
  return (
    <section id="ai" className="sec ai" aria-labelledby="ai-title">
      <div className="wrap">
        <SecHead head={ai} titleId="ai-title" />
        <div className="g12 ai-body">
          <span className="j-dot ghost jd jd-l ai-in" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
          <div className="ai-side">
            <p className="meta"><span className="idx">{ai.no}</span><span>{ai.kicker}</span></p>
            <ol className="owned pts" data-reveal="snap">
              {ai.points.map((p) => <li key={p} className="ow"><p>{p}</p></li>)}
            </ol>
            <p className="back">
              <a className="ul-link" href={ai.link.href}>{ai.link.label}<CaseArrow /></a>
            </p>
          </div>

          <figure className="fig fig-stage">
            <div className="stage" data-perch="ai-stage" data-perch-kind="stand" data-gesture="spin">
              <span className="j-dot ghost jd stage-a" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" />
              <span className="j-dot ghost jd stage-b" aria-hidden="true" data-scale="1" data-gesture="none" data-mouth="smile" />
              <svg viewBox="0 0 552 520" aria-hidden="true" focusable="false">
                <defs>
                  <pattern id="stage-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                    <path d="M0 0V6" stroke="rgba(22,24,28,.4)" strokeWidth="1" />
                  </pattern>
                </defs>
                <text x="18" y="28">{stage.name}</text>
                <path className="dh" d="M188 150V426M364 150V426M150 150H364" />
                <path className="d" d="M150 150V272M150 304V426M144 156 156 144M144 432 156 420" />
                <text x="150" y="292" textAnchor="middle">{stage.height}</text>
                <path className="band" d="M108 426A168 40 0 0 0 444 426V442A168 40 0 0 1 108 442Z" />
                <ellipse className="disc" cx="276" cy="426" rx="168" ry="40" />
                <ellipse className="ring" cx="276" cy="426" rx="130" ry="30" />
                <path className="dh" d="M108 442V506M444 442V506" />
                <path className="d" d="M108 500H172M212 500H444M102 506 114 494M438 506 450 494" />
                <text x="192" y="504" textAnchor="middle">{stage.width}</text>
                <path className="spin" d="M470 444A200 52 0 0 1 382 480" />
                <path className="spin-h" d="M380 481 391 474 390 484Z" />
                <text className="a" x="474" y="430">{stage.turns}</text>
              </svg>
              <Crops />
              {/* Dot: the turntable's centre. He stands here, feet on the dot, and turns once.
                  The poster is his still until the 3D figure is live. */}
              <span className="j-dot jd jd-stand ai-dot" aria-hidden="true" data-in="h" data-scale="2.1" data-gesture="spin" data-mouth="grin">
                <img className="kizz-poster" src={poster.src} width={poster.width} height={poster.height} alt="" loading="lazy" decoding="async" />
              </span>
              {/* Phones get this still instead of the line, the dot and the 3D figure. */}
              <img className="kizz-still ai-still" src={poster.src} width={poster.width} height={poster.height} alt={ai.stillAlt} loading="lazy" decoding="async" />
            </div>
            {/* Both captions share one cell and swap visibility, so the caption never changes
                height when the live figure arrives. */}
            <figcaption>
              <span className="fig-n">{ai.fig}</span>
              <span className="ai-caption">
                <span className="ai-cap ai-cap--still">{ai.captionStill}</span>
                <span className="ai-cap ai-cap--live">{ai.caption}</span>
              </span>
            </figcaption>
            <span className="j-dot ghost jd jd-r ai-end" aria-hidden="true" data-scale="0.8" data-gesture="none" data-mouth="smile" />
          </figure>
        </div>
      </div>
    </section>
  )
}
