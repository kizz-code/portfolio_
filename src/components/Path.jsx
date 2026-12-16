import { pathHead, pathSteps } from '../content/path.js'
import SecHead from './SecHead.jsx'
import '../styles/path.css'

// 05 My path so far: four stops set left and right of a zig-zag spine. Each stop is a block
// with a ruled top edge and a dotted lead out into the open columns between the two sides.
//
// Guide line: a real dot sits at the end of each lead; the line zig-zags between them in the
// open middle columns, then drops below the last row and sweeps back to the left margin for
// Contact. The last stop, EPAM, is perch 8: mini Kizz salutes from its top rule.
export default function Path() {
  const last = pathSteps.length - 1
  return (
    <section id="path" className="sec path" aria-labelledby="path-title">
      <div className="wrap">
        <SecHead head={pathHead} titleId="path-title" approach />
        {/* Ghost: 20px under the head, in the left margin, before the zig-zag starts. */}
        <div className="tl-start"><span className="j-dot ghost jd jd-l" aria-hidden="true" data-scale="0.6" data-gesture="none" data-mouth="smile" /></div>
        <ol className="tl">
          {pathSteps.map((s, i) => {
            const side = i % 2 ? 'r' : 'l'
            const perch = s.perch ? { 'data-perch': s.perch, 'data-perch-kind': 'edge', 'data-gesture': s.gesture } : {}
            return (
              <li key={s.title} className={`g12 tl-row tl-${side}${s.perch ? ' tl-epam' : ''}`}>
                <div className="tl-in" {...perch}>
                  <span
                    className="j-dot jd tl-dot"
                    aria-hidden="true"
                    data-scale="0.8"
                    data-gesture={s.gesture || 'none'}
                    data-mouth={s.mouth || 'smile'}
                  />
                  <p className="tl-date"><span className="idx">{s.no}</span><span>{s.date}</span></p>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  {/* Ghost under the last row, on its side of the spine. */}
                  {i === last && <span className="j-dot ghost jd tl-end" aria-hidden="true" data-scale="0.8" data-gesture="none" data-mouth="smile" />}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
